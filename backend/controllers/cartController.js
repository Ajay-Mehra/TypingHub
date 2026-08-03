const Cart = require('../models/Cart');
const Card = require('../models/Card');

// Helper to expand product details safely for both MongoDB ObjectIds and inline product objects
const populateCartItems = async (cart) => {
  if (!cart || !cart.items) return cart;
  const items = [];
  for (const item of cart.items) {
    let productData = item.product;
    if (typeof productData === 'string' || productData instanceof String) {
      if (String(productData).match(/^[0-9a-fA-F]{24}$/)) {
        const dbProduct = await Card.findById(productData);
        if (dbProduct) productData = dbProduct;
      }
    }
    items.push({
      product: productData,
      quantity: item.quantity
    });
  }
  return { ...cart.toObject(), items };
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
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Sync / overwrite full cart
// @route   POST /api/cart/sync
// @access  Private
exports.syncCart = async (req, res) => {
  try {
    const { items } = req.body; // Array of { product: object | id, quantity }
    const formattedItems = [];
    for (const item of items || []) {
      const prodVal = item.product || item.productId;
      if (!prodVal) continue;

      let dbProduct = null;
      if (typeof prodVal === 'object') {
        const pId = prodVal._id || prodVal.id;
        if (pId && String(pId).match(/^[0-9a-fA-F]{24}$/)) {
          dbProduct = await Card.findById(pId);
        }
      } else if (String(prodVal).match(/^[0-9a-fA-F]{24}$/)) {
        dbProduct = await Card.findById(prodVal);
      }

      // Discard affiliate products from sync cart
      if (dbProduct && dbProduct.productType === 'affiliate') {
        continue;
      }

      formattedItems.push({
        product: prodVal,
        quantity: Number(item.quantity) || 1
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
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Add single item to cart
// @route   POST /api/cart/add
// @access  Private
exports.addToCart = async (req, res) => {
  try {
    const { product, productId, quantity = 1 } = req.body;
    const targetProduct = product || productId;
    
    // Check if product is affiliate
    const targetId = typeof targetProduct === 'object' ? (targetProduct._id || targetProduct.id || targetProduct.slug) : targetProduct;
    if (targetId && String(targetId).match(/^[0-9a-fA-F]{24}$/)) {
      const dbProduct = await Card.findById(targetId);
      if (dbProduct && dbProduct.productType === 'affiliate') {
        return res.status(400).json({
          success: false,
          message: 'Affiliate products cannot be added to the shopping cart.'
        });
      }
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [{ product: targetProduct, quantity: Number(quantity) || 1 }] });
    } else {
      const existingIdx = cart.items.findIndex(item => {
        const itemId = typeof item.product === 'object' ? (item.product._id || item.product.slug) : item.product;
        return String(itemId) === String(targetId);
      });
      if (existingIdx > -1) {
        cart.items[existingIdx].quantity += Number(quantity) || 1;
      } else {
        cart.items.push({ product: targetProduct, quantity: Number(quantity) || 1 });
      }
    }
    await cart.save();
    const populated = await populateCartItems(cart);
    res.status(200).json({ success: true, cart: populated });
  } catch (err) {
    console.error('addToCart error:', err);
    res.status(500).json({ success: false, message: err.message });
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
    res.status(500).json({ success: false, message: err.message });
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
    res.status(500).json({ success: false, message: err.message });
  }
};
