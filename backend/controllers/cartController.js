const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Card = require('../models/Card');
const { availableQuantity, PUBLIC_PRODUCT_PROJECTION } = require('../utils/productCatalog');

const MAX_CART_LINES = 50;
const MAX_LINE_QUANTITY = 20;

/**
 * Reduces whatever the client sent for a cart line to a catalogue id.
 *
 * The cart used to persist the entire client-supplied product object, prices
 * included. Storing only the id means nothing in the cart can influence what an
 * order is later charged.
 */
const extractProductId = (raw) => {
  if (!raw) return null;
  if (typeof raw === 'object') {
    return raw._id || raw.id || raw.slug || null;
  }
  return raw;
};

/** Looks up the catalogue record for an id or slug, or null. */
const findCatalogueProduct = async (identifier) => {
  if (!identifier) return null;
  const value = String(identifier);
  if (mongoose.Types.ObjectId.isValid(value)) {
    const byId = await Card.findById(value);
    if (byId) return byId;
  }
  return Card.findOne({ slug: value.toLowerCase().trim() });
};

const clampQuantity = (value) => {
  const qty = Math.floor(Number(value));
  if (!Number.isFinite(qty) || qty < 1) return 1;
  return Math.min(qty, MAX_LINE_QUANTITY);
};

// Helper to expand product details safely for both MongoDB ObjectIds and inline product objects
const populateCartItems = async (cart) => {
  // removeFromCart can reach here with no cart at all; returning a well-formed
  // empty cart avoids a null being serialised to the client.
  if (!cart) return { items: [] };
  if (!cart.items) return cart;
  // Collect the ids first and resolve them in ONE query. The previous version
  // issued a findById per line inside the loop, and only matched plain strings —
  // so ObjectId-valued lines were returned to the client unpopulated.
  const ids = [];
  for (const item of cart.items) {
    const raw = item.product;
    const id = raw && typeof raw === 'object' && raw._id ? raw._id : raw;
    if (id && mongoose.Types.ObjectId.isValid(String(id))) ids.push(String(id));
  }

  const productsById = new Map();
  if (ids.length > 0) {
    const products = await Card.find({ _id: { $in: ids } }, PUBLIC_PRODUCT_PROJECTION);
    products.forEach((p) => productsById.set(String(p._id), p));
  }

  const items = cart.items.map((item) => {
    const raw = item.product;
    const id = raw && typeof raw === 'object' && raw._id ? raw._id : raw;
    const resolved = id ? productsById.get(String(id)) : null;
    return {
      product: resolved || raw,
      quantity: item.quantity
    };
  });

  const base = typeof cart.toObject === 'function' ? cart.toObject() : cart;
  return { ...base, items };
};

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const populated = await populateCartItems(cart);
    res.status(200).json({ success: true, cart: populated });
  } catch (err) {
    console.error('getCart error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Sync / overwrite full cart
// @route   POST /api/cart/sync
// @access  Private
exports.syncCart = async (req, res) => {
  try {
    const { items } = req.body; // Array of { product: object | id, quantity }
    if (items !== undefined && !Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'items must be an array' });
    }

    const incoming = (items || []).slice(0, MAX_CART_LINES);
    const formattedItems = [];
    const seen = new Set();

    for (const item of incoming) {
      const dbProduct = await findCatalogueProduct(extractProductId(item && (item.product || item.productId)));

      // Unknown products are dropped rather than stored verbatim: an unresolved
      // entry used to be persisted as the raw client object and could then be
      // priced from at checkout.
      if (!dbProduct) continue;
      // Hidden, pending, sold-out and partner (affiliate) items never sit in the cart.
      const available = availableQuantity(dbProduct);
      if (available < 1) continue;

      const key = String(dbProduct._id);
      if (seen.has(key)) continue;
      seen.add(key);

      formattedItems.push({
        product: dbProduct._id,
        quantity: Math.min(clampQuantity(item.quantity), available)
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: formattedItems });
    } else {
      cart.items = formattedItems;
    }
    await cart.save();
    const populated = await populateCartItems(cart);
    res.status(200).json({ success: true, cart: populated });
  } catch (err) {
    console.error('syncCart error:', err);
    res.status(500).json({ success: false, message: 'Server error syncing cart' });
  }
};

// @desc    Add single item to cart
// @route   POST /api/cart/add
// @access  Private
exports.addToCart = async (req, res) => {
  try {
    const { product, productId, quantity = 1 } = req.body;

    // Resolve against the catalogue. Unresolvable products are rejected instead
    // of being stored as opaque client data.
    const dbProduct = await findCatalogueProduct(extractProductId(product || productId));
    if (!dbProduct) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    if (dbProduct.productType === 'affiliate') {
      return res.status(400).json({
        success: false,
        message: 'Affiliate products cannot be added to the shopping cart.'
      });
    }
    const available = availableQuantity(dbProduct);
    if (available < 1) {
      return res.status(400).json({ success: false, message: 'This product is out of stock right now.' });
    }

    const addQty = clampQuantity(quantity);

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [{ product: dbProduct._id, quantity: Math.min(addQty, available) }] });
    } else {
      const existingIdx = cart.items.findIndex((item) => {
        const itemId = item.product && typeof item.product === 'object'
          ? (item.product._id || item.product.slug)
          : item.product;
        return String(itemId) === String(dbProduct._id);
      });
      if (existingIdx > -1) {
        // Clamp the running total too, not just the increment.
        cart.items[existingIdx].quantity = Math.min(available, clampQuantity(
          (Number(cart.items[existingIdx].quantity) || 0) + addQty
        ));
      } else {
        if (cart.items.length >= MAX_CART_LINES) {
          return res.status(400).json({ success: false, message: 'Your cart is full.' });
        }
        cart.items.push({ product: dbProduct._id, quantity: Math.min(addQty, available) });
      }
    }
    await cart.save();
    const populated = await populateCartItems(cart);
    res.status(200).json({ success: true, cart: populated });
  } catch (err) {
    console.error('addToCart error:', err);
    res.status(500).json({ success: false, message: 'Server error updating cart' });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/item/:productId
// @access  Private
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    let cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = cart.items.filter(item => {
        const itemId = typeof item.product === 'object' ? (item.product._id || item.product.slug) : item.product;
        return String(itemId) !== String(productId);
      });
      await cart.save();
    }
    const populated = await populateCartItems(cart);
    res.status(200).json({ success: true, cart: populated });
  } catch (err) {
    console.error('removeFromCart error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Clear full cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.status(200).json({ success: true, cart });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
