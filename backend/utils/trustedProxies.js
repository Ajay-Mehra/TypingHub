/**
 * Proxies whose X-Forwarded-For entries we believe: nginx on this machine
 * (loopback) and Cloudflare's edge. Production traffic arrives as
 * client -> Cloudflare -> nginx -> Node, so trusting a single hop made req.ip
 * the Cloudflare edge address and put unrelated visitors into one rate-limit
 * and login-lockout bucket. Express walks the chain from the right and stops
 * at the first address that is not listed here, which is the real visitor; a
 * client that reaches the origin directly cannot spoof its way past nginx,
 * because its own address is not a Cloudflare one.
 *
 * Ranges from https://www.cloudflare.com/ips-v4 and /ips-v6 (checked Oct 2026).
 */
const CLOUDFLARE_RANGES = [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22',
  '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20',
  '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13',
  '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32',
  '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32'
];

const PRODUCTION_TRUSTED_PROXIES = ['loopback', ...CLOUDFLARE_RANGES];

module.exports = { CLOUDFLARE_RANGES, PRODUCTION_TRUSTED_PROXIES };
