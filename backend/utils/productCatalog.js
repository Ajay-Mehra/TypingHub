/**
 * TypeGear catalogue rules shared by the product, cart and order controllers.
 *
 * Three kinds of product live in one collection:
 *   affiliate  an Amazon / Flipkart / other partner listing; the visitor buys
 *              on the partner site through our tracked link (we earn commission)
 *   self       TypeGear's own stock, sold through our cart and Razorpay/COD
 *   vendor     a local seller's stock that we list and sell through our cart;
 *              the seller's contact details are for the admin team only
 *
 * The admin form used to post its whole state straight into Mongoose, so a
 * product could be saved with an offer price above M.R.P., a base64 photo in
 * the document, a `javascript:` link or a vendor email that the public API
 * then returned to every visitor. Everything now passes through
 * validateProductInput() and public reads use PUBLIC_PRODUCT_PROJECTION.
 */

const PRODUCT_TYPES = ['affiliate', 'self', 'vendor'];
const VENDORS = ['amazon', 'flipkart', 'other'];
const STATUSES = ['pending', 'approved', 'rejected'];
const STOCK_STATUSES = ['in-stock', 'out-of-stock', 'limited'];

const CATEGORIES = [
  { id: 'keyboard', name: 'Keyboards' },
  { id: 'mouse', name: 'Mouse & Pads' },
  { id: 'laptop', name: 'Laptops' },
  { id: 'wrist-rest', name: 'Wrist Rests' },
  { id: 'furniture', name: 'Desks & Chairs' },
  { id: 'electronics', name: 'Electronics' },
  { id: 'books', name: 'Books & Guides' },
  { id: 'accessories', name: 'Accessories' },
  { id: 'stationery', name: 'Stationery' },
  { id: 'cables', name: 'Cables & Hubs' },
  { id: 'lighting', name: 'Desk Lighting' },
  { id: 'audio', name: 'Audio' },
  { id: 'storage', name: 'Storage' }
];
const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

// Pending vendor submissions and rejected items are never public. Documents
// written before `status` existed have no value and stay visible.
const PUBLIC_PRODUCT_FILTER = { isActive: true, status: { $nin: ['pending', 'rejected'] } };

// Seller contact details are for the admin team only.
const PUBLIC_PRODUCT_PROJECTION = { sellerEmail: 0, sellerPhone: 0, __v: 0 };

const LIMITS = {
  title: 160,
  slug: 120,
  description: 5000,
  feature: 200,
  features: 20,
  specKey: 60,
  specValue: 200,
  specs: 30,
  images: 12,
  url: 1000,
  metaTitle: 150,
  metaDescription: 300,
  tags: 20,
  sellerName: 80,
  brand: 60
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COUPON_RE = /^[A-Z0-9]{4,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const text = (value, max) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const longText = (value, max) => (typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim().slice(0, max) : '');

const toSlug = (value) => String(value || '')
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/[\s_]+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-|-$/g, '')
  .slice(0, LIMITS.slug)
  .replace(/-$/, '');

/** An https URL (or nothing). Anything else, including javascript:, is rejected. */
const httpsUrl = (value) => {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return '';
  if (raw.length > LIMITS.url) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
};

/**
 * Product photos are either our own uploads/static images or https URLs from a
 * shop's image CDN. data: URLs used to be stored inline and made each document
 * several megabytes.
 */
const imageUrl = (value) => {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return '';
  if (/^\/(uploads\/product-images|images)\/[A-Za-z0-9._\-/]+$/.test(raw) && !raw.includes('..')) return raw;
  return httpsUrl(raw);
};

const isPlaceholderImage = (src) => /\/images\/Main_LOGO\.webp$/i.test(String(src || ''));

/**
 * Why an affiliate link would earn nothing, or '' when it looks usable:
 * Amazon short links drop the Associates tag, and Flipkart, Pepperfry,
 * Vijay Sales, Tata CLiQ and Lenovo pay only through a CueLinks link.
 */
const affiliateLinkProblem = (link) => {
  let url;
  try { url = new URL(link); } catch { return ''; }
  const host = url.hostname.replace(/^www\./i, '').toLowerCase();
  if (host === 'amzn.to' || host === 'amzn.in' || host === 'link.amazon.in') {
    return 'Amazon short links lose the Associates tag. Paste the SiteStripe Full Link from amazon.in.';
  }
  if (/(^|\.)amazon\.in$/.test(host) && !/\/(dp|gp\/product)\/[A-Z0-9]{10}/i.test(url.pathname)) {
    return 'Amazon links must be a product page (/dp/ASIN). Use SiteStripe on the product page.';
  }
  if (/(^|\.)(flipkart\.com|fkrt\.it|pepperfry\.com|vijaysales\.com|tatacliq\.com|lenovo\.com|shopsy\.in)$/.test(host)) {
    return 'This shop pays only through CueLinks. Generate the link in CueLinks Link Kit and paste the linksredirect.com URL.';
  }
  return '';
};

const detectVendor = (link) => {
  try {
    const url = new URL(link);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    if (/(^|\.)(linksredirect\.com|clnk\.in|cuelinks\.com)$/.test(host)) {
      const inner = url.searchParams.get('url') || url.searchParams.get('dest') || '';
      return inner ? detectVendor(inner) : 'other';
    }
    if (host === 'amzn.to' || host === 'amzn.in' || /(^|\.)amazon\.(in|com)$/.test(host)) return 'amazon';
    if (host === 'fkrt.it' || /(^|\.)flipkart\.com$/.test(host)) return 'flipkart';
    return 'other';
  } catch {
    return 'other';
  }
};

/** Video demos: YouTube links or an https video file. */
const videoUrl = (value) => {
  const url = httpsUrl(value);
  if (!url) return url;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') return url;
    if (/\.(mp4|webm)$/i.test(parsed.pathname)) return url;
    return null;
  } catch {
    return null;
  }
};

const number = (value) => (value === '' || value === null || value === undefined ? NaN : Number(value));

/**
 * Validate a full product record. `existing` is the stored document when
 * editing; fields missing from `body` keep their stored value, so a partial
 * update (the list's Active toggle) is checked against the whole product.
 *
 * Returns { errors: string[], value }.
 */
function validateProductInput(body = {}, existing = null) {
  const src = { ...(existing || {}), ...(body || {}) };
  const errors = [];
  const value = {};

  value.productType = PRODUCT_TYPES.includes(src.productType) ? src.productType : 'affiliate';
  const sold = value.productType !== 'affiliate';

  value.title = text(src.title, LIMITS.title);
  if (value.title.length < 3) errors.push('Product title is required (at least 3 characters).');

  value.slug = toSlug(src.slug || value.title);
  if (!value.slug || !SLUG_RE.test(value.slug)) errors.push('URL slug may contain only a-z, 0-9 and hyphens.');

  value.category = toSlug(src.category);
  if (!CATEGORY_IDS.has(value.category)) errors.push('Choose a category from the list.');

  value.brand = text(src.brand, LIMITS.brand) || (sold ? 'TypeGear' : '');

  // ---- Where the product is bought -------------------------------------------
  if (!sold) {
    const link = httpsUrl(src.affiliateUrl || src.buyUrl);
    if (!link) errors.push('Affiliate link must be a full https:// URL (Amazon SiteStripe or CueLinks link).');
    const linkProblem = link ? affiliateLinkProblem(link) : '';
    if (linkProblem) errors.push(linkProblem);
    value.affiliateUrl = link || '';
    value.buyUrl = link || '';
    // The link decides the shop; a Pepperfry or Vijay Sales link left with
    // the form's default "Amazon" vendor used to read "Buy on Amazon".
    value.vendor = link ? detectVendor(link) : (VENDORS.includes(src.vendor) ? src.vendor : 'other');
    value.sellerName = text(src.sellerName, LIMITS.sellerName);
    value.sellerEmail = '';
    value.sellerPhone = '';
    value.stock = 0;
  } else {
    value.affiliateUrl = '';
    value.buyUrl = '';
    value.vendor = 'other';
    value.sellerName = text(src.sellerName, LIMITS.sellerName)
      || (value.productType === 'self' ? 'TypeGear' : '');
    if (value.productType === 'vendor' && !value.sellerName) errors.push('Seller name is required for a local seller product.');
    const email = text(src.sellerEmail, 160).toLowerCase();
    if (email && !EMAIL_RE.test(email)) errors.push('Seller email is not valid.');
    value.sellerEmail = email;
    const phone = String(src.sellerPhone || '').replace(/[^\d]/g, '').slice(-10);
    if (src.sellerPhone && phone.length !== 10) errors.push('Seller phone must be a 10-digit mobile number.');
    value.sellerPhone = phone;
    const stock = number(src.stock);
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) errors.push('Stock must be a whole number from 0 to 100000.');
    value.stock = Number.isInteger(stock) ? Math.max(0, Math.min(100000, stock)) : 0;
  }

  value.stockStatus = STOCK_STATUSES.includes(src.stockStatus) ? src.stockStatus : 'in-stock';

  // ---- Media -----------------------------------------------------------------
  const rawImages = Array.isArray(src.images) ? src.images : [];
  const images = [];
  rawImages.forEach((item, i) => {
    if (typeof item === 'string' && item.trim().startsWith('data:')) {
      errors.push(`Photo ${i + 1} is an inline file. Use Upload so it is saved as an image file.`);
      return;
    }
    const url = imageUrl(item);
    if (url === null) errors.push(`Photo ${i + 1} must be an https:// image URL or an uploaded image.`);
    else if (url) images.push(url);
  });
  value.images = [...new Set(images)].slice(0, LIMITS.images);
  const visible = src.isActive !== false && src.isActive !== 'false';
  // Hiding a product must always work, even for an old listing without a photo.
  if (visible && !value.images.some((src2) => !isPlaceholderImage(src2))) {
    errors.push('Add at least one real product photo before showing it in the store (the TypingHub logo is not a product photo).');
  }
  if (!value.images.length) value.images = ['/images/Main_LOGO.webp'];

  const video = videoUrl(src.demoVideoUrl);
  if (video === null) errors.push('Demo video must be a YouTube link or an https .mp4/.webm file.');
  value.demoVideoUrl = video || '';

  // ---- Price -----------------------------------------------------------------
  const mrp = number(src.originalPrice);
  const price = number(src.discountedPrice);
  if (!Number.isFinite(price) || price < (sold ? 1 : 0)) errors.push(sold ? 'Selling price must be at least ₹1.' : 'Price is required.');
  if (!Number.isFinite(mrp) || mrp < 0) errors.push('M.R.P. is required.');
  if (Number.isFinite(mrp) && Number.isFinite(price) && price > mrp) errors.push('Offer price cannot be more than M.R.P.');
  value.originalPrice = Number.isFinite(mrp) ? Math.round(mrp * 100) / 100 : 0;
  value.discountedPrice = Number.isFinite(price) ? Math.round(price * 100) / 100 : 0;
  value.currency = 'INR';

  // Store coupons only make sense for products sold through our own checkout.
  const couponCode = text(src.couponCode, 20).toUpperCase();
  const couponDiscount = number(src.couponDiscount);
  value.couponType = src.couponType === 'percentage' ? 'percentage' : 'flat';
  if (sold && couponCode) {
    if (!COUPON_RE.test(couponCode)) errors.push('Coupon code must be 4–20 letters or numbers.');
    if (value.couponType === 'percentage' && !(couponDiscount >= 1 && couponDiscount <= 90)) {
      errors.push('Coupon percentage must be from 1 to 90.');
    }
    if (value.couponType === 'flat' && !(couponDiscount >= 1 && couponDiscount < value.discountedPrice)) {
      errors.push('Flat coupon must be at least ₹1 and less than the selling price.');
    }
    value.couponCode = couponCode;
    value.couponDiscount = Number.isFinite(couponDiscount) ? Math.round(couponDiscount * 100) / 100 : 0;
  } else {
    value.couponCode = '';
    value.couponDiscount = 0;
  }

  // ---- Copy ------------------------------------------------------------------
  value.description = longText(src.description, LIMITS.description);
  if (visible && value.description.length < 20) errors.push('Write a short description (at least 20 characters).');
  value.features = (Array.isArray(src.features) ? src.features : [])
    .map((f) => text(f, LIMITS.feature)).filter(Boolean).slice(0, LIMITS.features);
  const specs = {};
  if (src.specs && typeof src.specs === 'object' && !Array.isArray(src.specs)) {
    Object.entries(src.specs).slice(0, LIMITS.specs).forEach(([k, v]) => {
      const key = text(k, LIMITS.specKey).replace(/[.$]/g, '');
      const val = text(typeof v === 'number' ? String(v) : v, LIMITS.specValue);
      if (key && val) specs[key] = val;
    });
  }
  value.specs = specs;
  value.tags = (Array.isArray(src.tags) ? src.tags : String(src.tags || '').split(','))
    .map((t) => text(t, 40).toLowerCase()).filter(Boolean).slice(0, LIMITS.tags);

  // Ratings come from the partner listing; our own checkout has no reviews yet.
  if (sold) {
    value.rating = 0;
    value.reviewCount = 0;
  } else {
    const rating = number(src.rating);
    const count = number(src.reviewCount);
    value.rating = Number.isFinite(rating) ? Math.max(0, Math.min(5, Math.round(rating * 10) / 10)) : 0;
    value.reviewCount = Number.isInteger(count) && count > 0 ? Math.min(count, 100000000) : 0;
    if (value.reviewCount === 0) value.rating = 0;
  }

  // ---- Visibility --------------------------------------------------------------
  value.metaTitle = text(src.metaTitle, LIMITS.metaTitle);
  value.metaDescription = text(src.metaDescription, LIMITS.metaDescription);
  const priority = number(src.priority);
  value.priority = Number.isFinite(priority) ? Math.max(1, Math.min(1000, Math.round(priority))) : 100;
  value.isActive = src.isActive !== false && src.isActive !== 'false';
  value.isFeatured = src.isFeatured === true || src.isFeatured === 'true';
  value.isLightningDeal = src.isLightningDeal === true || src.isLightningDeal === 'true';
  value.isDealOfTheDay = src.isDealOfTheDay === true || src.isDealOfTheDay === 'true';
  value.status = STATUSES.includes(src.status) ? src.status : 'approved';

  return { errors, value };
}

/** Whether a sold (self/vendor) product can be ordered in `quantity`. */
function availableQuantity(product) {
  if (!product || product.productType === 'affiliate') return 0;
  if (product.isActive === false) return 0;
  if (product.status === 'pending' || product.status === 'rejected') return 0;
  if (product.stockStatus === 'out-of-stock') return 0;
  const stock = Number(product.stock);
  return Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : 0;
}

module.exports = {
  PRODUCT_TYPES,
  CATEGORIES,
  PUBLIC_PRODUCT_FILTER,
  PUBLIC_PRODUCT_PROJECTION,
  validateProductInput,
  availableQuantity,
  detectVendor,
  affiliateLinkProblem,
  toSlug,
  isPlaceholderImage
};
