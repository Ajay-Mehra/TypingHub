import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStar,
  faSearchPlus,
  faTimes,
  faChevronRight,
  faExternalLinkAlt,
  faShieldAlt,
  faTruck,
  faUndo,
  faCheckCircle,
  faArrowLeft,
  faShoppingCart,
  faBolt,
  faCheck,
  faTag,
  faLock,
  faPlayCircle,
  faStore,
  faMinus,
  faPlus,
  faCreditCard
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  Product,
  formatRatingPlus,
  formatReviewCountPlus,
  getAffiliateBuyLabel,
  getCategoryDisplayName,
  getTrackedAffiliateUrl,
  productAvailability,
  productImageAt,
  productSourceLabel,
  trackAffiliateClick
} from '../types/Product';
import { productAPI, cartAPI } from '../services/api';
import { getAccessToken } from '../utils/authToken';
import './ProductDetail.css';
import { safeExternalUrl } from '../utils/safeUrl';
import AdSlot from '../components/common/AdSlot';

const ProductCard = lazy(() => import('../components/ProductCard/ProductCard'));

const trackEvent = (eventName: string, properties: Record<string, any> = {}) => {
  try {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, properties);
    }
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageZoom, setShowImageZoom] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeModalTab, setActiveModalTab] = useState<'images' | 'videos'>('images');
  const [activeMediaTab, setActiveMediaTab] = useState<'photos' | 'video'>('photos');

  const isAffiliate = useMemo(() => {
    if (!product) return true;
    return product.productType === 'affiliate' || Boolean(product.affiliateUrl && product.productType !== 'self');
  }, [product]);

  // Memoized calculations
  const { discountPercentage, savings } = useMemo(() => {
    if (!product) return { discountPercentage: 0, savings: 0 };
    const discount = Math.round(((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100);
    const save = product.originalPrice - product.discountedPrice;
    return { discountPercentage: discount, savings: save };
  }, [product]);

  // Memoized affiliate URL
  const affiliateUrl = useMemo(() => {
    if (!product) return '';
    // Scheme-checked: affiliateUrl is admin/vendor-supplied and lands in an
    // anchor href, where a `javascript:` value would execute on click.
    return safeExternalUrl(
      getTrackedAffiliateUrl(product.buyUrl || product.affiliateUrl, product.slug, 'affiliate'),
      ''
    );
  }, [product]);

  const fetchProduct = useCallback(async (productSlug: string) => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    setRelatedProducts([]);
    let data: Product;
    try {
      data = await productAPI.getProductBySlug(productSlug);
    } catch (err) {
      const missing = (err as { status?: number })?.status === 404;
      setNotFound(missing);
      setProduct(null);
      setRelatedProducts([]);
      setError(missing ? 'This product is no longer available.' : 'Product details are temporarily unavailable. Please try again.');
      setLoading(false);
      return;
    }

    // Show the product as soon as it arrives; "More in <category>" loads after
    // it instead of holding the whole page back for a second request.
    setProduct(data);
    setLoading(false);
    if (!data.category) return;
    try {
      const relatedResponse = await productAPI.getProductsByCategory(data.category, 1, 10);
      setRelatedProducts(
        (relatedResponse.products || [])
          .filter((p: Product) => p._id !== data._id && p.isActive !== false)
          .slice(0, 5)
      );
    } catch {
      setRelatedProducts([]);
    }
  }, []);

  useEffect(() => {
    if (slug) fetchProduct(slug);
  }, [slug, fetchProduct]);

  const openImageZoom = useCallback(() => {
    setShowImageZoom(true);
    trackEvent('image_zoom_open', { product_id: product?._id, image_index: selectedImageIndex });
  }, [product?._id, selectedImageIndex]);

  const closeImageZoom = useCallback(() => setShowImageZoom(false), []);

  const handleBuyClick = useCallback(() => {
    // Same event as the store cards, so partner clicks report together.
    if (product) trackAffiliateClick(product, 'product-page');
    trackEvent('buy_button_click', {
      product_id: product?._id,
      product_name: product?.title,
      product_vendor: product?.vendor,
      product_price: product?.discountedPrice
    });
  }, [product]);

  // Adds the item to the shared TypeGear cart (localStorage, read by the
  // store page) and, for Buy now, opens checkout there. "Buy now" used to show
  // an alert and do nothing.
  const addToStoreCart = (item: Product, qty: number, openCheckout: boolean) => {
    const { orderable, left } = productAvailability(item);
    if (!orderable) return;
    try {
      const saved = localStorage.getItem('typegear_cart_items');
      const items: any[] = saved ? JSON.parse(saved) : [];
      const key = item._id || item.slug;
      const index = items.findIndex((it) => (it.product?._id || it.product?.slug) === key);
      const cap = Math.min(20, left);
      if (index > -1) items[index].quantity = Math.min(cap, Number(items[index].quantity || 0) + qty);
      else items.push({ product: item, quantity: Math.min(cap, qty) });
      localStorage.setItem('typegear_cart_items', JSON.stringify(items));
      const token = getAccessToken();
      if (token) {
        cartAPI.syncCart(items.map((i) => ({ productId: i.product._id || i.product.slug, quantity: i.quantity })), token).catch(() => {});
      }
    } catch {
      // Storage blocked: fall through to the store page anyway.
    }
    if (openCheckout) navigate('/typegear?checkout=1');
    else setCartNotice(`Added ${qty} × "${item.title.slice(0, 40)}" to your cart.`);
  };

  if (loading) {
    return (
      <div className="product-detail-page loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-page error">
        <Helmet>
          <title>{notFound ? 'Product Not Found' : 'Product Temporarily Unavailable'} - TypeGear Store</title>
          {notFound && <meta name="robots" content="noindex, follow" />}
        </Helmet>
        <div className="error-message">
          <h2>{notFound ? 'Product Not Found' : 'Unable to load product'}</h2>
          <p>{error || 'The product you are looking for does not exist.'}</p>
          <Link to="/typegear" className="back-button">
            <FontAwesomeIcon icon={faArrowLeft} /> Back to TypeGear Store
          </Link>
        </div>
      </div>
    );
  }

  const videoUrl = product.demoVideoUrl || '';
  const source = productSourceLabel(product);
  const availability = productAvailability(product);
  const maxQty = Math.max(1, Math.min(5, availability.left || 1));
  const rupees = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const categoryName = getCategoryDisplayName(product.category || '') || 'Typing gear';
  const sourceTone = product.productType === 'self' ? 'own' : product.productType === 'vendor' ? 'seller' : (product.vendor || 'other');
  const showRating = isAffiliate && product.rating > 0 && product.rating <= 5 && product.reviewCount > 0;
  const highlights = (product.features || []).filter(Boolean).slice(0, 8);
  const specs = Object.entries(product.specs || {}).filter(([k, v]) => k && v);
  const showMobileBar = isAffiliate ? Boolean(affiliateUrl) : availability.orderable;
  const facts: { icon: IconDefinition; label: string; value: string }[] = isAffiliate
    ? [
        { icon: faStore, label: 'Sold on', value: `A seller on ${source}` },
        { icon: faTruck, label: 'Delivery', value: `By ${source}; date shown on their page` },
        { icon: faUndo, label: 'Returns & warranty', value: `As per the ${source} listing` },
        { icon: faCreditCard, label: 'Payment', value: `On ${source}` }
      ]
    : [
        { icon: faStore, label: 'Sold by', value: product.productType === 'vendor' ? `${product.sellerName || 'Local seller'} (local seller)` : 'TypeGear by TypingHub' },
        { icon: faTruck, label: 'Delivery', value: 'Charge shown at checkout; track it in My Orders' },
        { icon: faShieldAlt, label: 'Warranty', value: 'As stated by the brand' },
        { icon: faCreditCard, label: 'Payment', value: 'Options shown at checkout (Razorpay)' }
      ];

  // Refined Lightbox Modal Component
  const ImageZoomModal = () => (
    <div className="amazon-lightbox-overlay" onClick={closeImageZoom}>
      <div className="amazon-lightbox-content" onClick={(e) => e.stopPropagation()}>
        <button className="amazon-lightbox-close" onClick={closeImageZoom} title="Close Preview">
          <FontAwesomeIcon icon={faTimes} />
        </button>

        <div className="amazon-lightbox-header">
          <button
            className={`lightbox-tab ${activeModalTab === 'images' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('images')}
          >
            IMAGES ({product.images.length})
          </button>
          {videoUrl && (
            <button
              className={`lightbox-tab ${activeModalTab === 'videos' ? 'active' : ''}`}
              onClick={() => setActiveModalTab('videos')}
            >
              DEMO VIDEO
            </button>
          )}
        </div>

        <div className="amazon-lightbox-body">
          <div className="amazon-lightbox-main-stage">
            {activeModalTab === 'images' ? (
              <img src={product.images[selectedImageIndex]} alt={product.title} loading="lazy" />
            ) : videoUrl ? (
              (!videoUrl.includes('youtube') && !videoUrl.includes('youtu.be')) ? (
                <video
                  src={videoUrl}
                  controls
                  style={{ width: '100%', height: '100%', borderRadius: '8px', background: '#000' }}
                />
              ) : (
                <iframe
                  src={videoUrl
                    .replace(/^https:\/\/(www\.|m\.)?youtube\.com\/watch\?v=/, 'https://www.youtube-nocookie.com/embed/')
                    .replace(/^https:\/\/youtu\.be\//, 'https://www.youtube-nocookie.com/embed/')
                    .replace(/&.*$/, '')}
                  title="Product Demo Video"
                  style={{ width: '100%', height: '100%', border: 'none', borderRadius: '8px' }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )
            ) : (
              <div style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                <FontAwesomeIcon icon={faPlayCircle} style={{ fontSize: '48px', color: '#2563eb', marginBottom: '12px' }} />
                <h4 style={{ margin: '0 0 6px', color: '#0f172a' }}>No video for this product yet</h4>
              </div>
            )}
          </div>

          <div className="amazon-lightbox-sidebar">
            <h3 className="lightbox-prod-title">{product.title}</h3>
            <div className="lightbox-thumb-grid">
              {product.images.map((image, index) => (
                <div
                  key={index}
                  className={`lightbox-thumb-box ${index === selectedImageIndex ? 'active' : ''}`}
                  onClick={() => { setSelectedImageIndex(index); setActiveModalTab('images'); }}
                >
                  <img src={productImageAt(image, 160)} alt={`Thumbnail ${index + 1}`} loading="lazy" decoding="async" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{`${product.title} — TypeGear Store | TypingHub`}</title>
        <meta name="description" content={product.description || 'Premium typing gear and peripherals.'} />
        <meta name="keywords" content={`${product.title}, ${product.category}, ${product.vendor}, keyboard, typing practice, exam gear`} />
        {/* Partner product pages carry little original text; keep them out of the
            index (links still followed) until each has its own write-up. */}
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={`https://typinghub.in/products/${product.slug || product._id}`} />
        <link rel="preconnect" href="https://m.media-amazon.com" />
        <link rel="preconnect" href="https://rukminim2.flixcart.com" />
        <meta property="og:title" content={`${product.title} — TypeGear Store`} />
        <meta property="og:description" content={product.description || ''} />
        {product.images?.[0] && <meta property="og:image" content={product.images[0]} />}
        <meta property="og:url" content={`https://typinghub.in/products/${product.slug || product._id}`} />
        <meta property="og:type" content="product" />
      </Helmet>

      <div className={`product-detail-page${showMobileBar ? ' has-mbar' : ''}`}>

        {/* ── MAIN PRODUCT SECTION: 2-COLUMN SPLIT GRID ── */}
        <div className="pd-apple-grid">

          {/* ── LEFT MEDIA COLUMN ── */}
          <div className="pd-media-column">

            {/* MAIN IMAGE STAGE CONTAINER */}
            <div className="pd-media-part1-container">
              <div className="pd-part-header">
                <span className="pd-part-label">Primary Product Images</span>
              </div>

              {/* 2-Section Split Grid */}
              <div className="pd-part1-split-grid">

                {/* Sub-Section A: Main Product View (Fixed Primary Image 0) */}
                <div className="pd-subpart-box main-view">
                  <span className="pd-subpart-tag">Main Product View</span>
                  <img
                    src={productImageAt(product.images[0] || '/images/Main_LOGO.webp', 720)}
                    alt={product.title}
                    className="pd-main-stage-img no-modal"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/Main_LOGO.webp'; }}
                    decoding="async"
                  />
                </div>

                {/* Sub-Section B: Angle & Detail View (Selected Gallery Angle - Opens Lightbox Modal) */}
                <div className="pd-subpart-box secondary-view clickable-modal" onClick={openImageZoom}>
                  <span className="pd-subpart-tag">Angle &amp; Detail View</span>
                  <img
                    src={productImageAt(
                      product.images.length > 1
                        ? (selectedImageIndex === 0 ? product.images[1] : product.images[selectedImageIndex])
                        : product.images[0] || '/images/Main_LOGO.webp',
                      720
                    )}
                    alt={`${product.title} angle detail`}
                    className="pd-main-stage-img"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/Main_LOGO.webp'; }}
                    loading="lazy"
                  />
                  <button className="pd-stage-zoom-btn" onClick={openImageZoom} title="Expand View Modal">
                    <FontAwesomeIcon icon={faSearchPlus} />
                  </button>
                </div>

              </div>
            </div>

            {/* Gallery Angles & Video Bar */}
            <div className="pd-media-part2-container">
              <div className="pd-part2-tabs">
                <button
                  className={`pd-part2-tab ${activeMediaTab === 'photos' ? 'active' : ''}`}
                  onClick={() => setActiveMediaTab('photos')}
                >
                  All Angles ({product.images.length})
                </button>
                {videoUrl && (
                  <button
                    className={`pd-part2-tab ${activeMediaTab === 'video' ? 'active' : ''}`}
                    onClick={() => setActiveMediaTab('video')}
                  >
                    <FontAwesomeIcon icon={faPlayCircle} /> Video Demo
                  </button>
                )}
              </div>

              {activeMediaTab === 'photos' ? (
                <div className="pd-thumb-gallery-horizontal">
                  {product.images.map((image, index) => {
                    const activeIndex = selectedImageIndex === 0 ? 1 : selectedImageIndex;
                    const isActive = product.images.length > 1 ? index === activeIndex : index === 0;
                    return (
                      <div
                        key={index}
                        className={`pd-thumb-item ${isActive ? 'active' : ''}`}
                        onMouseEnter={() => setSelectedImageIndex(index === 0 && product.images.length > 1 ? 1 : index)}
                        onClick={() => setSelectedImageIndex(index === 0 && product.images.length > 1 ? 1 : index)}
                      >
                        <img src={productImageAt(image, 160)} alt={`${product.title} thumb ${index + 1}`} loading="lazy" decoding="async" />
                      </div>
                    );
                  })}
                  <button className="pd-gallery-full-btn" onClick={openImageZoom}>
                    <FontAwesomeIcon icon={faSearchPlus} />
                    <span>View All Images</span>
                  </button>
                </div>
              ) : (
                <div className="pd-video-demo-card" onClick={openImageZoom}>
                  <FontAwesomeIcon icon={faPlayCircle} className="pd-video-play-icon" />
                  <div className="pd-video-info">
                    <strong>Product video</strong>
                    <span>Click to watch the demo</span>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* ── RIGHT COLUMN: buy box ── */}
          <div className="pd-buy">
            <div className="pd-buy-card pd-buy-main">
              <div className="pd-buy-tags">
                <span className={`pd-source pd-source--${sourceTone}`}>
                  <FontAwesomeIcon icon={isAffiliate ? faExternalLinkAlt : faStore} />
                  {isAffiliate ? `On ${source}` : product.productType === 'vendor' ? `Local seller · ${source}` : 'Sold by TypeGear'}
                </span>
                <Link to="/typegear" className="pd-cat-tag" title="Back to the TypeGear store"><FontAwesomeIcon icon={faArrowLeft} /> Store · {categoryName}</Link>
              </div>

              <h1 className="pd-title">{product.title}</h1>

              {showRating && (
                <div className="pd-rating-row">
                  <span className="pd-rating-pill">{formatRatingPlus(product.rating)} <FontAwesomeIcon icon={faStar} /></span>
                  <span>{formatReviewCountPlus(product.reviewCount)} ratings on {source}</span>
                </div>
              )}

              <div className="pd-price-box">
                <div className="pd-price-line">
                  <strong className="pd-price-now">{rupees(product.discountedPrice)}</strong>
                  {product.originalPrice > product.discountedPrice && (
                    <span className="pd-price-mrp">M.R.P. <s>{rupees(product.originalPrice)}</s></span>
                  )}
                  {discountPercentage > 0 && <span className="pd-price-off">{discountPercentage}% off</span>}
                </div>
                {savings > 0 && <span className="pd-save">You save {rupees(savings)}</span>}
                <p className="pd-price-note">
                  {isAffiliate
                    ? `Price seen on ${source}; it can change. The final price is the one on ${source}.`
                    : 'Inclusive of all taxes. Delivery charge is shown at checkout.'}
                </p>
              </div>

              {!isAffiliate && product.couponCode && (
                <div className="pd-coupon">
                  <span className="pd-coupon-icon"><FontAwesomeIcon icon={faTag} /></span>
                  <div>
                    <strong>
                      Save {product.couponType === 'percentage' ? `${product.couponDiscount}%` : rupees(product.couponDiscount || 0)} with code <code>{product.couponCode}</code>
                    </strong>
                    <span>Enter the code in the cart before you pay.</span>
                  </div>
                </div>
              )}

              {isAffiliate ? (
                <div className="pd-actions">
                  {affiliateUrl ? (
                    <a
                      href={affiliateUrl}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className={`pd-btn pd-btn--partner pd-btn--${product.vendor || 'other'}`}
                      onClick={handleBuyClick}
                    >
                      <span>{getAffiliateBuyLabel(product)}</span>
                      <FontAwesomeIcon icon={faExternalLinkAlt} />
                    </a>
                  ) : (
                    <span className="pd-btn pd-btn--disabled">Link coming soon</span>
                  )}
                  <p className="pd-action-note">
                    <FontAwesomeIcon icon={faLock} /> You order and pay on {source}. Opens in a new tab.
                  </p>
                </div>
              ) : (
                <div className="pd-actions">
                  {availability.orderable && (
                    <div className="pd-qty" role="group" aria-label="Quantity">
                      <span className="pd-qty-label">Quantity</span>
                      <div className="pd-stepper">
                        <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="One less">
                          <FontAwesomeIcon icon={faMinus} />
                        </button>
                        <span aria-live="polite">{quantity}</span>
                        <button type="button" onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} disabled={quantity >= maxQty} aria-label="One more">
                          <FontAwesomeIcon icon={faPlus} />
                        </button>
                      </div>
                      <span className={`pd-stock${availability.left <= 5 ? ' is-low' : ''}`}>{availability.label}</span>
                    </div>
                  )}
                  <div className="pd-btn-row">
                    <button type="button" className="pd-btn pd-btn--cart" disabled={!availability.orderable} onClick={() => addToStoreCart(product, quantity, false)}>
                      <FontAwesomeIcon icon={faShoppingCart} />
                      <span>{availability.orderable ? 'Add to cart' : 'Out of stock'}</span>
                    </button>
                    <button type="button" className="pd-btn pd-btn--buy" disabled={!availability.orderable} onClick={() => addToStoreCart(product, quantity, true)}>
                      <FontAwesomeIcon icon={faBolt} />
                      <span>Buy now</span>
                    </button>
                  </div>
                  {cartNotice && (
                    <p className="pd-cart-notice" role="status">
                      <FontAwesomeIcon icon={faCheckCircle} /> {cartNotice} <Link to="/typegear?cart=open">View cart</Link>
                    </p>
                  )}
                </div>
              )}

              <ul className="pd-facts">
                {facts.map((f) => (
                  <li key={f.label}>
                    <span className="pd-fact-icon"><FontAwesomeIcon icon={f.icon} /></span>
                    <span className="pd-fact-text"><strong>{f.label}</strong><span>{f.value}</span></span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Second row: About (highlights and description) and Specifications
              start on one line and stretch to the same height. */}
          {(highlights.length > 0 || product.description) && (
            <section className="pd-buy-card pd-highlights pd-about" aria-labelledby="pd-about-heading">
              <h2 id="pd-about-heading">About this item</h2>
              {highlights.length > 0 && (
                <ul>
                  {highlights.map((feat, i) => (
                    <li key={i}><FontAwesomeIcon icon={faCheck} /> <span>{feat}</span></li>
                  ))}
                </ul>
              )}
              {product.description && product.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
            </section>
          )}

          {specs.length > 0 && (
            <section className="pd-buy-card pd-details-specs pd-specs" aria-labelledby="pd-specs-heading">
              <h2 id="pd-specs-heading">Specifications</h2>
              <dl>
                {specs.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

        </div>

        <AdSlot kind="display" />

        {/* ── SIMILAR PRODUCTS ── */}
        {relatedProducts.length > 0 && (
          <section className="pd-similar-section" aria-labelledby="pd-similar-heading">
            <div className="pd-similar-head">
              <h2 id="pd-similar-heading">More in {categoryName}</h2>
              <Link to="/typegear">See all products <FontAwesomeIcon icon={faChevronRight} /></Link>
            </div>
            <div className="pd-similar-grid">
              {relatedProducts.map((relProduct) => (
                <Suspense fallback={<div className="pd-card-placeholder" />} key={relProduct.slug || relProduct._id}>
                  <ProductCard product={relProduct} onAddToCart={(p) => addToStoreCart(p, 1, false)} />
                </Suspense>
              ))}
            </div>
          </section>
        )}

        <AdSlot kind="multiplex" />

        {/* ── GUIDE & PRACTICE LINKS ── */}
        <p className="pd-guide-links">
          Before you buy:{' '}
          <Link to="/typegear#tg-guide-heading">Which keyboard SSC typing tests use</Link>{' · '}
          <Link to="/ssc-cgl-test">Free SSC CGL typing test</Link>{' · '}
          <Link to="/typing-test">Typing speed test</Link>
        </p>

        {/* ── AFFILIATE DISCLOSURE ── */}
        {isAffiliate && (
          <section className="pd-disclosure">
            <strong>Affiliate disclosure</strong>
            <p>
              As an Amazon Associate TypingHub earns from qualifying purchases, and we may earn a commission from other partners (through CueLinks) at no extra cost to you.
              Prices and availability can change; the price, warranty and delivery shown on the seller&apos;s site when you buy are the ones that apply.
            </p>
          </section>
        )}

        {/* ── PHONE BUY BAR ── */}
        {showMobileBar && (
          <div className="pd-mbar">
            <div className="pd-mbar-price">
              <strong>{rupees(product.discountedPrice)}</strong>
              {discountPercentage > 0 && <span>{discountPercentage}% off</span>}
            </div>
            {isAffiliate ? (
              <a
                href={affiliateUrl}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className={`pd-btn pd-btn--partner pd-btn--${product.vendor || 'other'}`}
                onClick={handleBuyClick}
              >
                <span>{getAffiliateBuyLabel(product)}</span>
                <FontAwesomeIcon icon={faExternalLinkAlt} />
              </a>
            ) : (
              <button type="button" className="pd-btn pd-btn--buy" onClick={() => addToStoreCart(product, quantity, false)}>
                <FontAwesomeIcon icon={faShoppingCart} />
                <span>Add to cart</span>
              </button>
            )}
          </div>
        )}

      </div>

      {showImageZoom && <ImageZoomModal />}
    </>
  );
};

export default ProductDetail;
