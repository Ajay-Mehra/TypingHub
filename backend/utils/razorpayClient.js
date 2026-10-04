const Razorpay = require('razorpay');

/**
 * One lazily-built Razorpay client for the competition payment paths.
 *
 * Built on first use so the modules that import it still load (for unit tests
 * and free competitions) when credentials are absent. Tests swap in a fake
 * with __setRazorpayClientForTests and never reach the real API.
 */
let client = null;

const getRazorpayClient = () => {
  if (!client) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials are not configured');
    }
    client = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  }
  return client;
};

const __setRazorpayClientForTests = (fake) => {
  client = fake;
};

module.exports = { getRazorpayClient, __setRazorpayClientForTests };
