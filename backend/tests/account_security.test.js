// Offline tests for account-scoped data: "my orders" must not match orders by
// a profile mobile or an unverified email. Order.find is stubbed.

require('./testConfigPlaceholders');

const Order = require('../models/Order');
const { getMyOrders } = require('../controllers/orderController');

const fakeRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

const captureQuery = async (user) => {
  let captured = null;
  const original = Order.find;
  Order.find = (query) => { captured = query; return { sort: async () => [] }; };
  try {
    await getMyOrders({ user }, fakeRes());
  } finally {
    Order.find = original;
  }
  return captured;
};

async function runAccountSecurityTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Account Security Tests ---');

  let q = await captureQuery({ _id: 'u1', email: 'victim@example.com', mobile: '9999999999', isEmailVerified: false });
  let text = JSON.stringify(q);
  assert(!text.includes('9999999999'), 'My orders never matches on a self-entered profile mobile');
  assert(!text.includes('victim@example.com'), 'My orders ignores guest orders for an unverified email');
  assert(text.includes('"user":"u1"'), 'My orders still returns the account\'s own orders');

  q = await captureQuery({ _id: 'u2', email: 'owner@example.com', isEmailVerified: true });
  text = JSON.stringify(q);
  assert(text.includes('owner@example.com') && text.includes('"user":null'), 'A verified email links only unowned guest orders');

  q = await captureQuery({ _id: 'u3', email: 'legacy@example.com' });
  assert(!JSON.stringify(q).includes('legacy@example.com'), 'An account with no verification record does not pull guest orders by email');
}

module.exports = { runAccountSecurityTests };
