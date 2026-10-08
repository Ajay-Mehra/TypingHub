/**
 * TypeGear store emails: a confirmation to the buyer and a notice to the store
 * inbox whenever an order is confirmed (COD placed, or online payment
 * verified). Built on the same sendOnce() idempotency as the course emails, so
 * a repeated Razorpay callback never emails twice.
 *
 * STORE_ORDERS_EMAIL overrides the inbox that receives new-order notices
 * (default: the support inbox).
 */
const emailLayout = require('./emailLayout');
const mailer = require('./mailer');
const { sendOnce } = require('./transactionalEmails');

const { renderEmail, safeName } = emailLayout;

const rupees = (amount) => `₹${(Math.max(0, Number(amount) || 0)).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function itemRows(order) {
  return (order.items || []).map((it) => [
    `${(it.product && it.product.title) || 'TypeGear item'} × ${it.quantity}`,
    rupees((Number(it.price) || 0) * (Number(it.quantity) || 0))
  ]);
}

function totalsRows(order) {
  return [
    ['Items', rupees(order.subtotal)],
    ...(Number(order.discount) > 0 ? [['Coupon discount', `−${rupees(order.discount)}${order.couponCode ? ` (${order.couponCode})` : ''}`]] : []),
    ['Delivery', Number(order.shippingFee) > 0 ? rupees(order.shippingFee) : 'Free'],
    ['Total', rupees(order.totalAmount)]
  ];
}

function addressLine(addr = {}) {
  return [addr.addressLine, addr.landmark, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ');
}

function buyerMail(order) {
  const origin = emailLayout.siteOrigin();
  const who = safeName(order.shippingAddress && order.shippingAddress.fullName);
  const paid = order.paymentStatus === 'Paid';
  const subject = paid ? `Payment received — order ${order.orderId}` : `Order placed — ${order.orderId}`;
  const body = renderEmail({
    eyebrow: 'TypeGear order',
    context: paid ? 'Payment received' : 'Cash on delivery',
    title: 'Thank you for your order',
    blocks: [
      `Hello${who ? ` ${who}` : ''},`,
      paid
        ? ['We have received your payment for order ', { b: order.orderId }, '. We will email you again when it is dispatched.']
        : ['Your order ', { b: order.orderId }, ' is placed with cash on delivery. Please keep the amount ready when it arrives.'],
      { chips: [
        { text: paid ? 'Paid online' : 'Cash on delivery', tone: paid ? 'green' : 'blue' },
        { text: order.orderStatus || 'Pending', tone: 'blue' }
      ] },
      { rows: itemRows(order) },
      { rows: totalsRows(order) },
      { rows: [['Deliver to', `${(order.shippingAddress && order.shippingAddress.fullName) || ''}, ${addressLine(order.shippingAddress)}`]] }
    ],
    button: { label: 'View my orders', url: `${origin}/typegear` },
    after: [{ small: 'Questions about delivery, returns or a damaged item? Reply to this email with your order number.' }],
    reason: 'You received this email because an order was placed on the TypeGear store with this address.'
  });
  return { subject, ...body };
}

function storeInboxMail(order) {
  const origin = emailLayout.siteOrigin();
  const addr = order.shippingAddress || {};
  const subject = `New TypeGear order ${order.orderId} — ${rupees(order.totalAmount)} (${order.paymentMethod === 'COD' ? 'COD' : order.paymentStatus})`;
  const sellers = [...new Set((order.items || [])
    .map((it) => it.product && it.product.productType === 'vendor' ? it.product.sellerName : '')
    .filter(Boolean))];
  const body = renderEmail({
    eyebrow: 'Store admin',
    context: 'New order to dispatch',
    title: `Order ${order.orderId}`,
    blocks: [
      { rows: itemRows(order) },
      { rows: totalsRows(order) },
      { rows: [
        ['Payment', `${order.paymentMethod} (${order.paymentStatus})`],
        ['Customer', addr.fullName || ''],
        ['Mobile', addr.mobile || ''],
        ['Address', addressLine(addr)],
        ...(sellers.length ? [['Local seller(s)', sellers.join(', ')]] : [])
      ] }
    ],
    button: { label: 'Open orders in admin', url: `${origin}/admin/dashboard` },
    reason: 'Sent to the TypeGear store inbox for every confirmed order.'
  });
  return { subject, ...body };
}

/**
 * Email the buyer and the store inbox once the order is confirmed. Safe to
 * call more than once for the same order; it never throws.
 */
async function sendStoreOrderEmails(order) {
  if (!order || !order.orderId) return { sent: false };
  const results = {};
  const buyer = (order.shippingAddress && order.shippingAddress.email) || order.guestEmail || '';
  if (buyer) {
    results.buyer = await sendOnce(`store_order:${order.orderId}:buyer:${order.paymentStatus}`, 'store_order', buyer, buyerMail(order));
  }
  const inbox = mailer.headerSafe(process.env.STORE_ORDERS_EMAIL || emailLayout.supportEmail());
  if (inbox) {
    results.store = await sendOnce(`store_order:${order.orderId}:store:${order.paymentStatus}`, 'store_order_admin', inbox, storeInboxMail(order));
  }
  return results;
}

module.exports = { sendStoreOrderEmails, templates: { buyerMail, storeInboxMail } };
