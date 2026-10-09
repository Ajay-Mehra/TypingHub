// Offline tests for the TypeGear store: product validation, public field
// hiding, server-side coupons, stock checks/reservation and the order email
// templates. Mongoose model methods are stubbed; no database or network.

const mongoose = require('mongoose');
const {
  validateProductInput,
  availableQuantity,
  PUBLIC_PRODUCT_FILTER,
  PUBLIC_PRODUCT_PROJECTION
} = require('../utils/productCatalog');

const goodAffiliate = () => ({
  title: 'Dell KB216 Wired Keyboard',
  productType: 'affiliate',
  affiliateUrl: 'https://www.amazon.in/dp/B00ZYLMQH0?tag=typinghuboffi-21',
  images: ['https://m.media-amazon.com/images/I/61abc.jpg'],
  originalPrice: 1799,
  discountedPrice: 599,
  category: 'keyboard',
  description: 'Full-size membrane keyboard with a numeric keypad for exam practice.',
  features: ['104 keys', ''],
  rating: 4.3,
  reviewCount: 41897
});

const goodSelf = () => ({
  title: 'TypeGear Wrist Rest',
  productType: 'self',
  images: ['/uploads/product-images/product-1.webp'],
  originalPrice: 499,
  discountedPrice: 349,
  category: 'wrist-rest',
  description: 'Memory foam wrist rest sized for full-size keyboards.',
  stock: 12,
  couponCode: 'first50',
  couponType: 'flat',
  couponDiscount: 50,
  rating: 5,
  reviewCount: 900
});

function runValidationTests(assert) {
  let r = validateProductInput(goodAffiliate());
  assert(r.errors.length === 0, `A complete affiliate product validates (${r.errors[0] || ''})`);
  assert(r.value.vendor === 'amazon', 'Vendor is detected from an Amazon link');
  assert(r.value.slug === 'dell-kb216-wired-keyboard', 'Slug is made from the title when empty');
  assert(r.value.features.length === 1, 'Empty feature rows are dropped');
  assert(r.value.rating === 4.3 && r.value.reviewCount === 41897, 'Partner rating is kept for affiliate products');
  assert(r.value.stock === 0 && r.value.couponCode === '', 'Affiliate products carry no stock or store coupon');

  r = validateProductInput({ ...goodAffiliate(), affiliateUrl: 'javascript:alert(1)' });
  assert(r.errors.some((e) => /https/.test(e)), 'A javascript: affiliate link is rejected');

  r = validateProductInput({ ...goodAffiliate(), affiliateUrl: 'https://amzn.to/3abcXYZ' });
  assert(r.errors.some((e) => /short links/.test(e)), 'An amzn.to link (no Associates tag) is rejected');

  r = validateProductInput({ ...goodAffiliate(), affiliateUrl: 'https://www.flipkart.com/x/p/itm123?pid=ABC' });
  assert(r.errors.some((e) => /CueLinks/.test(e)), 'A raw Flipkart link (earns nothing) is rejected');

  r = validateProductInput({
    ...goodAffiliate(),
    vendor: 'amazon',
    affiliateUrl: 'https://linksredirect.com/?cid=308011&source=linkkit&url=https%3A%2F%2Fwww.pepperfry.com%2Fproduct%2Fchair-1.html'
  });
  assert(r.errors.length === 0 && r.value.vendor === 'other', 'A CueLinks Pepperfry link is saved as vendor "other" even when the form said Amazon');

  r = validateProductInput({ ...goodAffiliate(), discountedPrice: 2000 });
  assert(r.errors.some((e) => /more than M\.R\.P/.test(e)), 'Offer price above M.R.P. is rejected');

  r = validateProductInput({ ...goodAffiliate(), images: ['data:image/png;base64,AAAA'] });
  assert(r.errors.some((e) => /inline file/.test(e)), 'Inline base64 photos are rejected');

  r = validateProductInput({ ...goodAffiliate(), images: ['/images/Main_LOGO.webp'] });
  assert(r.errors.some((e) => /real product photo/.test(e)), 'The logo alone is not accepted as a photo for a visible product');
  r = validateProductInput({ ...goodAffiliate(), images: ['/images/Main_LOGO.webp'], isActive: false });
  assert(r.errors.length === 0, 'A hidden product can be saved without a real photo (so it can always be switched off)');

  r = validateProductInput({ ...goodAffiliate(), category: 'weapons' });
  assert(r.errors.some((e) => /category/.test(e)), 'Unknown category is rejected');

  r = validateProductInput({ ...goodAffiliate(), demoVideoUrl: 'https://evil.example/x.exe' });
  assert(r.errors.some((e) => /video/i.test(e)), 'A non-video demo link is rejected');
  r = validateProductInput({ ...goodAffiliate(), demoVideoUrl: 'https://youtu.be/abc123' });
  assert(r.errors.length === 0 && r.value.demoVideoUrl === 'https://youtu.be/abc123', 'A YouTube demo link is kept');

  r = validateProductInput(goodSelf());
  assert(r.errors.length === 0, `A complete own-stock product validates (${r.errors[0] || ''})`);
  assert(r.value.affiliateUrl === '' && r.value.vendor === 'other', 'Own-stock products carry no affiliate link');
  assert(r.value.couponCode === 'FIRST50', 'Coupon codes are upper-cased');
  assert(r.value.rating === 0 && r.value.reviewCount === 0, 'Own-stock products cannot show invented ratings');

  r = validateProductInput({ ...goodSelf(), couponDiscount: 349 });
  assert(r.errors.some((e) => /Flat coupon/.test(e)), 'A flat coupon equal to the price is rejected');
  r = validateProductInput({ ...goodSelf(), couponType: 'percentage', couponDiscount: 95 });
  assert(r.errors.some((e) => /percentage/.test(e)), 'A coupon above 90% is rejected');

  r = validateProductInput({ ...goodSelf(), productType: 'vendor', sellerName: '' });
  assert(r.errors.some((e) => /Seller name/.test(e)), 'A local seller product needs the seller name');
  r = validateProductInput({ ...goodSelf(), productType: 'vendor', sellerName: 'Sharma Computers', sellerPhone: '+91 98765 43210', sellerEmail: 'shop@example.com' });
  assert(r.errors.length === 0 && r.value.sellerPhone === '9876543210', 'Seller phone is normalised to 10 digits');

  r = validateProductInput({ ...goodSelf(), stock: -1 });
  assert(r.errors.some((e) => /Stock/.test(e)), 'Negative stock is rejected');

  // Partial update: only isActive is sent, the stored record supplies the rest.
  r = validateProductInput({ isActive: false }, validateProductInput(goodSelf()).value);
  assert(r.errors.length === 0 && r.value.isActive === false && r.value.title === 'TypeGear Wrist Rest', 'A partial update is validated against the stored product');
}

function runVisibilityTests(assert) {
  assert(PUBLIC_PRODUCT_FILTER.isActive === true, 'Public listing shows active products only');
  assert(PUBLIC_PRODUCT_FILTER.status.$nin.includes('pending') && PUBLIC_PRODUCT_FILTER.status.$nin.includes('rejected'), 'Pending and rejected products are never public');
  assert(PUBLIC_PRODUCT_PROJECTION.sellerEmail === 0 && PUBLIC_PRODUCT_PROJECTION.sellerPhone === 0, 'Seller contact details are hidden from public reads');

  const base = { productType: 'self', isActive: true, status: 'approved', stockStatus: 'in-stock', stock: 3 };
  assert(availableQuantity(base) === 3, 'Available quantity follows stock');
  assert(availableQuantity({ ...base, stockStatus: 'out-of-stock' }) === 0, 'Out-of-stock status blocks orders');
  assert(availableQuantity({ ...base, status: 'pending' }) === 0, 'A pending vendor product cannot be ordered');
  assert(availableQuantity({ ...base, productType: 'affiliate' }) === 0, 'Affiliate products cannot be ordered here');
}

/** Minimal Express-like response. */
const fakeRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

async function runOrderTests(assert) {
  process.env.DISABLE_BACKGROUND_JOBS = 'true';
  const Card = require('../models/Card');
  const Order = require('../models/Order');
  const StoreConfig = require('../models/StoreConfig');
  const controller = require('../controllers/orderController');

  const id = new mongoose.Types.ObjectId();
  const product = {
    _id: id,
    slug: 'typegear-wrist-rest',
    title: 'TypeGear Wrist Rest',
    images: ['/uploads/product-images/p.webp'],
    productType: 'vendor',
    sellerName: 'Sharma Computers',
    sellerEmail: 'private@example.com',
    sellerPhone: '9876543210',
    isActive: true,
    status: 'approved',
    stockStatus: 'in-stock',
    stock: 2,
    discountedPrice: 300,
    couponCode: 'SAVE10',
    couponType: 'percentage',
    couponDiscount: 10
  };
  const doc = () => ({ ...product, toObject: () => ({ ...product }) });

  const originals = {
    findById: Card.findById, findOne: Card.findOne, updateOne: Card.updateOne,
    cfg: StoreConfig.findOne, save: Order.prototype.save
  };
  const stockOps = [];
  let saved = null;
  try {
    Card.findById = async (x) => (String(x) === String(id) ? doc() : null);
    Card.findOne = async () => null;
    Card.updateOne = async (q, u) => {
      stockOps.push({ q, u });
      const want = q.stock && q.stock.$gte;
      if (want && product.stock < want) return { modifiedCount: 0 };
      product.stock += u.$inc.stock;
      return { modifiedCount: 1 };
    };
    StoreConfig.findOne = async () => ({ enableCOD: true, freeShippingThreshold: 499, flatShippingFee: 50 });
    Order.prototype.save = async function save() { saved = this; return this; };

    const address = { fullName: 'Ravi', mobile: '9999999999', pincode: '110001', addressLine: '1 Main Road', city: 'Delhi', state: 'Delhi' };
    const order = (body) => {
      const res = fakeRes();
      return controller.createOrder({ body: { shippingAddress: address, paymentMethod: 'COD', ...body } }, res).then(() => res);
    };

    let res = await order({ items: [{ product: { _id: String(id), discountedPrice: 1 }, quantity: 1 }], discount: 9999 });
    assert(res.statusCode === 201, `COD order is placed (${res.body && res.body.message})`);
    assert(saved.subtotal === 300 && saved.discount === 0 && saved.shippingFee === 50 && saved.totalAmount === 350,
      'Price comes from the catalogue and a client-posted discount is ignored');
    assert(!saved.items[0].product.sellerPhone && !saved.items[0].product.sellerEmail, 'Orders do not copy the seller contact details');
    assert(saved.stockReserved === true && product.stock === 1, 'Placing the order reserves stock');

    res = await order({ items: [{ product: String(id), quantity: 1 }], couponCode: 'save10' });
    assert(res.statusCode === 201 && saved.discount === 30 && saved.couponCode === 'SAVE10', 'A product coupon is applied by the server');
    assert(product.stock === 0, 'Second order takes the last unit');

    res = await order({ items: [{ product: String(id), quantity: 1 }] });
    assert(res.statusCode === 400 && /out of stock/.test(res.body.message), 'An order for a sold-out product is refused');

    product.stock = 5;
    res = await order({ items: [{ product: String(id), quantity: 1 }], couponCode: 'TYPING10' });
    assert(res.statusCode === 400 && /does not apply/.test(res.body.message), 'An unknown coupon is refused instead of silently ignored');

    res = await order({ items: [{ product: String(id), quantity: 6 }] });
    assert(res.statusCode === 400 && /Only 5/.test(res.body.message), 'Quantity above stock is refused with the number left');

    // Release returns stock exactly once.
    const OrderModel = Order;
    const origFindOneAndUpdate = OrderModel.findOneAndUpdate;
    let released = 0;
    OrderModel.findOneAndUpdate = async (q) => {
      if (q.stockReserved === true && released === 0) {
        released++;
        return { items: [{ product: { _id: id }, quantity: 2 }] };
      }
      return null;
    };
    try {
      const before = product.stock;
      assert(await controller.releaseOrderStock({ _id: new mongoose.Types.ObjectId() }) === true, 'Cancelling releases reserved stock');
      assert(product.stock === before + 2, 'Released stock is added back');
      assert(await controller.releaseOrderStock({ _id: new mongoose.Types.ObjectId() }) === false && product.stock === before + 2, 'A second release does nothing');
    } finally {
      OrderModel.findOneAndUpdate = origFindOneAndUpdate;
    }
  } finally {
    Card.findById = originals.findById;
    Card.findOne = originals.findOne;
    Card.updateOne = originals.updateOne;
    StoreConfig.findOne = originals.cfg;
    Order.prototype.save = originals.save;
  }
}

function runEmailTemplateTests(assert) {
  const { templates } = require('../utils/storeOrderEmails');
  const order = {
    orderId: 'ORD-TG-ABC123',
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    orderStatus: 'Pending',
    subtotal: 600,
    discount: 30,
    couponCode: 'SAVE10',
    shippingFee: 0,
    totalAmount: 570,
    items: [{ product: { title: 'TypeGear <b>Wrist</b> Rest', productType: 'vendor', sellerName: 'Sharma Computers' }, quantity: 2, price: 300 }],
    shippingAddress: { fullName: 'Ravi', mobile: '9999999999', addressLine: '1 Main Road', city: 'Delhi', state: 'Delhi', pincode: '110001' }
  };
  const buyer = templates.buyerMail(order);
  assert(/ORD-TG-ABC123/.test(buyer.subject) && /cash on delivery/i.test(buyer.text), 'Buyer email names the order and payment method');
  assert(!/<b>Wrist<\/b>/.test(buyer.html), 'Product titles are escaped in the email HTML');
  const inbox = templates.storeInboxMail(order);
  assert(/Sharma Computers/.test(inbox.text) && /9999999999/.test(inbox.text), 'Store inbox email lists the seller and the customer mobile');
}

async function runTypeGearStoreTests(assert) {
  runValidationTests(assert);
  runVisibilityTests(assert);
  await runOrderTests(assert);
  runEmailTemplateTests(assert);
}

module.exports = { runTypeGearStoreTests };

if (require.main === module) {
  let failed = 0;
  let passed = 0;
  const assert = (cond, msg) => {
    if (cond) { passed++; console.log(`  ✓ ${msg}`); } else { failed++; console.error(`  ✗ ${msg}`); }
  };
  runTypeGearStoreTests(assert)
    .then(() => {
      console.log(`\n${passed} passed, ${failed} failed`);
      process.exit(failed ? 1 : 0);
    })
    .catch((err) => { console.error(err); process.exit(1); });
}
