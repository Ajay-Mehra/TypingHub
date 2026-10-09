export interface Product {
  _id: string;
  id?: string; // Optional for backward compatibility
  slug: string;
  title: string;
  affiliateUrl: string;
  vendor: 'amazon' | 'flipkart' | 'other';
  images: string[];
  originalPrice: number;
  discountedPrice: number;
  currency: string;
  description: string;
  features: string[];
  specs?: Record<string, any>; // Optional specs
  category: string; // Changed from strict union to string for flexibility
  isActive: boolean;
  tags: string[];
  rating: number;
  reviewCount: number;
  stockStatus?: 'in-stock' | 'out-of-stock' | 'limited';
  clicks?: number; // Optional clicks
  // SEO Fields
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  // Priority/Featured System
  priority?: number;
  isFeatured?: boolean;
  isLightningDeal?: boolean;
  isDealOfTheDay?: boolean;
  // TypeGear Hybrid E-Commerce Fields
  productType?: 'affiliate' | 'self' | 'vendor';
  buyUrl?: string;
  stock?: number;
  sellerName?: string;
  sellerEmail?: string; // admin only, never returned by the public API
  sellerPhone?: string; // admin only, never returned by the public API
  demoVideoUrl?: string;
  status?: 'pending' | 'approved' | 'rejected';
  brand?: string;
  // Coupon & Promotion System
  couponCode?: string;
  couponDiscount?: number;
  couponType?: 'flat' | 'percentage';
  createdAt?: string;
  updatedAt?: string;
}

/** Store categories, in the order the store shows them. */
export const STORE_CATEGORIES: { id: string; name: string }[] = [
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

/** Partner listing bought on Amazon / Flipkart / another site through our link. */
export const isAffiliateProduct = (p: Pick<Product, 'productType' | 'affiliateUrl'>): boolean =>
  p.productType === 'affiliate' || (!p.productType && Boolean(p.affiliateUrl));

/** Who the buyer actually buys from. */
export const productSourceLabel = (p: Pick<Product, 'productType' | 'vendor' | 'sellerName' | 'affiliateUrl' | 'buyUrl'>): string => {
  if (p.productType === 'self') return 'TypeGear';
  if (p.productType === 'vendor') return p.sellerName || 'Local seller';
  if (p.vendor === 'amazon') return 'Amazon';
  if (p.vendor === 'flipkart') return 'Flipkart';
  return getAffiliateBuyLabel(p as Product).replace(/^Buy on /, '');
};

/**
 * Whether an own-stock / local-seller product can go in the cart, and how many.
 * Partner listings always "buy on site"; their stock is the partner's.
 */
export const productAvailability = (p: Product): { orderable: boolean; left: number; label: string } => {
  if (isAffiliateProduct(p)) return { orderable: false, left: 0, label: '' };
  const left = Math.max(0, Math.floor(Number(p.stock) || 0));
  if (p.stockStatus === 'out-of-stock' || left < 1) return { orderable: false, left: 0, label: 'Out of stock' };
  if (left <= 5) return { orderable: true, left, label: `Only ${left} left` };
  return { orderable: true, left, label: 'In stock' };
};

// Utility function to calculate discount percentage
export const calculateDiscountPercent = (originalPrice: number, discountedPrice: number): number => {
  if (originalPrice <= 0) return 0;
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
};

// Utility function to calculate savings amount
export const calculateSavings = (originalPrice: number, discountedPrice: number): number => {
  return originalPrice - discountedPrice;
};

// Partner images are stored at full size (1500px on Amazon, 832px on
// Flipkart; 90–130 KB each). Cards and thumbnails ask the same CDN for a
// smaller rendition of the same picture (10–25 KB). Other URLs pass through.
export const productImageAt = (url: string, px: number): string => {
  if (!url) return url;
  const amazon = url.match(/^(https:\/\/m\.media-amazon\.com\/images\/I\/[^./]+)(?:\.[^/]*)?\.(jpe?g|png|webp)$/i);
  if (amazon) return `${amazon[1]}._SL${px}_.${amazon[2]}`;
  const flipkart = url.match(/^(https:\/\/rukminim\d\.flixcart\.com\/image\/)\d+\/\d+\/([^?]+)(?:\?.*)?$/i);
  if (flipkart) return `${flipkart[1]}${px}/${px}/${flipkart[2]}?q=80`;
  // Pepperfry serves only fixed sizes (others return 403).
  const pepperfry = url.match(/^(https:\/\/ii\d\.pepperfry\.com\/media\/catalog\/product\/[^/]+\/[^/]+\/)\d+x\d+(\/[^?]+)$/i);
  if (pepperfry) return `${pepperfry[1]}${px <= 260 ? '236x260' : px <= 544 ? '494x544' : '800x880'}${pepperfry[2]}`;
  const vijaySales = url.match(/^(https:\/\/vsprod\.vijaysales\.com\/media\/catalog\/product\/[^?]+\.(?:jpe?g|png|webp))(?:\?.*)?$/i);
  if (vijaySales) return `${vijaySales[1]}?optimize=medium&fit=bounds&height=${px}&width=${px}`;
  return url;
};

// Marketplace ratings are shown rounded down ("4+", "48,000+"), so a figure
// copied on one day does not read as a live, exact number later.
export const formatRatingPlus = (rating: number): string => {
  const floored = Math.floor(Number(rating || 0) * 2) / 2;
  return `${floored % 1 === 0 ? floored.toFixed(0) : floored.toFixed(1)}+`;
};

export const formatReviewCountPlus = (count: number): string => {
  const n = Math.floor(Number(count || 0));
  if (n < 10) return String(n);
  const step = n >= 1000 ? 1000 : n >= 100 ? 100 : 10;
  return `${(Math.floor(n / step) * step).toLocaleString('en-IN')}+`;
};

// Utility function to format price with currency
export const formatPrice = (price: number, currency: string = 'INR'): string => {
  return `${currency === 'INR' ? '₹' : '$'}${price.toLocaleString()}`;
};

// Utility function to get vendor display name
export const getVendorDisplayName = (vendor: string): string => {
  switch (vendor) {
    case 'amazon':
      return 'Amazon';
    case 'flipkart':
      return 'Flipkart';
    default:
      return 'Other';
  }
};

// Utility function to get category display name
export const getCategoryDisplayName = (category: string): string => {
  const known = STORE_CATEGORIES.find((c) => c.id === category);
  if (known) return known.name;
  switch (category) {
    case 'keyboard':
      return 'Keyboards';
    case 'mouse':
      return 'Mouse & Mousepads';
    case 'laptop':
      return 'Laptops';
    case 'wrist-rest':
      return 'Wrist Rests';
    case 'furniture':
      return 'Furniture';
    case 'electronics':
      return 'Electronics';
    case 'books':
      return 'Books & Study Material';
    case 'accessories':
      return 'Accessories';
    case 'stationery':
      return 'Stationery';
    case 'cables':
      return 'Cables & Connectors';
    case 'lighting':
      return 'Lighting';
    case 'audio':
      return 'Audio Equipment';
    case 'storage':
      return 'Storage Solutions';
    default:
      return category;
  }
};

// Utility function to get vendor color
export const getVendorColor = (vendor: string): string => {
  switch (vendor) {
    case 'amazon':
      return '#ff9900';
    case 'flipkart':
      return '#2874f0';
    default:
      return '#6b7280';
  }
};

// Helper to extract clean domain name from URL for affiliate buttons
export const getAffiliateBuyLabel = (product: Product): string => {
  const { vendor, affiliateUrl, buyUrl, sellerName } = product;
  if (vendor === 'amazon') return 'Buy on Amazon';
  if (vendor === 'flipkart') return 'Buy on Flipkart';

  if (sellerName) return `Buy on ${sellerName}`;

  const targetUrl = affiliateUrl || buyUrl || '';
  if (targetUrl && targetUrl !== '#') {
    try {
      let parsed = new URL(targetUrl);
      // CueLinks wraps the merchant link (linksredirect.com/?...&url=<merchant>);
      // name the merchant, not the redirect service.
      const wrapped = /(^|\.)linksredirect\.com$/i.test(parsed.hostname) ? parsed.searchParams.get('url') : null;
      if (wrapped) parsed = new URL(wrapped);
      let host = parsed.hostname.replace(/^www\./i, '');
      const KNOWN: Record<string, string> = {
        'pepperfry.com': 'Pepperfry', 'vijaysales.com': 'Vijay Sales', 'tatacliq.com': 'Tata CLiQ',
        'lenovo.com': 'Lenovo', 'shopsy.in': 'Shopsy', 'jiomart.com': 'JioMart'
      };
      const known = Object.keys(KNOWN).find((d) => host === d || host.endsWith(`.${d}`));
      if (known) return `Buy on ${KNOWN[known]}`;
      const parts = host.split('.');
      let name = '';
      if (parts.length === 2) {
        name = parts[0];
      } else if (parts.length > 2) {
        const skipSubdomains = ['store', 'shop', 'www', 'en', 'in', 'play', 'app', 'support'];
        if (skipSubdomains.includes(parts[0].toLowerCase())) {
          name = parts[1];
        } else {
          name = parts[0];
        }
      }
      if (name) {
        if (name.toLowerCase() === 'hp') {
          name = 'HP';
        } else if (name.toLowerCase() === 'pc') {
          name = 'PC';
        } else {
          name = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
        }
        return `Buy on ${name}`;
      }
    } catch (e) {
      // Fallback
    }
  }

  // Fallback to sellerName or "Website"
  const name = sellerName || 'Website';
  return `Buy on ${name}`;
};

export const AMAZON_ASSOCIATE_TAG = 'typinghuboffi-21';

const normalizeHost = (hostname: string): string => hostname.replace(/^www\./i, '').toLowerCase();

const isCueLinksHost = (hostname: string): boolean => {
  const host = normalizeHost(hostname);
  return (
    host === 'linksredirect.com' ||
    host.endsWith('.linksredirect.com') ||
    host === 'clnk.in' ||
    host.endsWith('.clnk.in') ||
    host === 'cuelinks.com' ||
    host.endsWith('.cuelinks.com')
  );
};

const isAmazonShortHost = (hostname: string): boolean => {
  const host = normalizeHost(hostname);
  return host === 'amzn.to' || host === 'amzn.in' || host.startsWith('link.amazon.');
};

const isAmazonStoreHost = (hostname: string): boolean => {
  const host = normalizeHost(hostname);
  if (isAmazonShortHost(host)) return false;
  return host === 'amazon.in' || host === 'amazon.com' || host.endsWith('.amazon.in') || host.endsWith('.amazon.com');
};

const isFlipkartHost = (hostname: string): boolean => {
  const host = normalizeHost(hostname);
  return host === 'flipkart.com' || host.endsWith('.flipkart.com') || host === 'dl.flipkart.com' || host === 'fkrt.it';
};

/** Infer marketplace from a pasted Amazon, Flipkart, or CueLinks URL. */
export const detectAffiliateVendor = (urlStr: string): 'amazon' | 'flipkart' | 'other' => {
  if (!urlStr) return 'other';
  try {
    const url = new URL(urlStr);
    const host = normalizeHost(url.hostname);
    if (isCueLinksHost(host)) {
      const inner = url.searchParams.get('url') || url.searchParams.get('dest') || '';
      if (inner) return detectAffiliateVendor(inner);
      return 'other';
    }
    if (isAmazonStoreHost(host) || isAmazonShortHost(host)) return 'amazon';
    if (isFlipkartHost(host)) return 'flipkart';
    return 'other';
  } catch {
    return 'other';
  }
};

// Amazon Associates tag on amazon.in product URLs. CueLinks and Amazon short links stay unchanged.
export const getTrackedAffiliateUrl = (urlStr: string, slug: string = 'deal', source: string = 'store'): string => {
  if (!urlStr || urlStr === '#') return '#';
  try {
    const url = new URL(urlStr);
    const host = normalizeHost(url.hostname);

    if (isCueLinksHost(host) || isAmazonShortHost(host)) {
      return urlStr;
    }

    if (isAmazonStoreHost(host)) {
      url.searchParams.set('tag', AMAZON_ASSOCIATE_TAG);
      return url.toString();
    }

    url.searchParams.set('utm_source', 'typegear');
    url.searchParams.set('utm_medium', source);
    url.searchParams.set('utm_campaign', 'products');
    url.searchParams.set('utm_content', slug);
    return url.toString();
  } catch {
    return urlStr;
  }
};

export const getAffiliateHref = (
  product: Pick<Product, 'buyUrl' | 'affiliateUrl' | 'slug'>,
  source: string = 'store'
): string => {
  const raw = product.buyUrl || product.affiliateUrl || '';
  return getTrackedAffiliateUrl(raw, product.slug || 'deal', source);
};

/** GA4 event for a click that leaves for a partner shop. */
export const trackAffiliateClick = (product: Product, placement: string) => {
  try {
    const gtag = (window as any).gtag;
    if (typeof gtag === 'function') {
      gtag('event', 'affiliate_click', {
        item_id: product.slug,
        item_name: product.title,
        item_brand: productSourceLabel(product),
        value: product.discountedPrice,
        currency: 'INR',
        placement
      });
    }
  } catch {
    // Analytics never blocks the purchase link.
  }
};
