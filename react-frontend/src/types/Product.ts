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
  sellerEmail?: string;
  status?: 'pending' | 'approved' | 'rejected';
  brand?: string;
  // Coupon & Promotion System
  couponCode?: string;
  couponDiscount?: number;
  couponType?: 'flat' | 'percentage';
  createdAt?: string;
  updatedAt?: string;
}

// Utility function to calculate discount percentage
export const calculateDiscountPercent = (originalPrice: number, discountedPrice: number): number => {
  if (originalPrice <= 0) return 0;
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
};

// Utility function to calculate savings amount
export const calculateSavings = (originalPrice: number, discountedPrice: number): number => {
  return originalPrice - discountedPrice;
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

  const targetUrl = affiliateUrl || buyUrl || '';
  if (targetUrl && targetUrl !== '#') {
    try {
      const parsed = new URL(targetUrl);
      let host = parsed.hostname.replace(/^www\./i, '');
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
