import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faStar, 
  faSearchPlus, 
  faTimes, 
  faChevronLeft, 
  faChevronRight, 
  faExternalLinkAlt, 
  faShieldAlt, 
  faTruck, 
  faUndo, 
  faCheckCircle, 
  faArrowLeft,
  faHeart,
  faShoppingCart,
  faBolt,
  faChevronDown,
  faChevronUp,
  faCheck,
  faTag,
  faAward,
  faPercent,
  faLock,
  faPlayCircle
} from '@fortawesome/free-solid-svg-icons';
import { Product, getAffiliateBuyLabel, getTrackedAffiliateUrl } from '../types/Product';
import { productAPI, cartAPI } from '../services/api';
import { getAccessToken } from '../utils/authToken';
import './ProductDetail.css';
import { safeExternalUrl } from '../utils/safeUrl';

const ProductCard = lazy(() => import('../components/ProductCard/ProductCard'));

const trackEvent = (eventName: string, properties: Record<string, any> = {}) => {
  try {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, properties);
    }
    console.log('Analytics Event:', eventName, properties);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageZoom, setShowImageZoom] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeModalTab, setActiveModalTab] = useState<'images' | 'videos'>('images');
  const [activeMediaTab, setActiveMediaTab] = useState<'photos' | 'video'>('photos');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [openOverview, setOpenOverview] = useState(true);
  const [openFeatures, setOpenFeatures] = useState(true);
  const [openSpecs, setOpenSpecs] = useState(true);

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

  // Sample fallback product
  const sampleProducts: Product[] = [
    {
      _id: 'sample-1',
      title: 'Redragon K552 Kumara Mechanical Gaming Keyboard (Tactile Blue Switches)',
      slug: 'redragon-k552-kumara-keyboard',
      description: 'Compact 87-key Tenkeyless mechanical keyboard with dust-proof blue switches. Designed specifically for government exam aspirants (SSC CGL DEST, RRB NTPC, CPCT) and enthusiasts seeking ultimate tactile feedback, rapid keystroke precision, and durable key travel.',
      category: 'keyboard',
      vendor: 'amazon',
      originalPrice: 3499,
      discountedPrice: 2299,
      currency: 'INR',
      rating: 4.6,
      reviewCount: 3420,
      images: ['/images/Main_LOGO.webp'],
      features: [
        '87 Key TKL Compact Layout — Maximizes desk space for ergonomic mouse travel.',
        'Custom Dust-Proof Mechanical Blue Switches — Medium resistance & crisp tactile feedback.',
        'RGB Rainbow Backlit LED Lighting — 19 lighting modes & user programmable presets.',
        'Double-shot Injection Molded Keycaps — Crystal clear backlighting & non-fading key legends.',
        'Heavy-Duty Aircraft-Grade Aluminum Construction — Non-flex rigid body build for exam speed.'
      ],
      specs: { 
        'Brand': 'Redragon',
        'Model': 'K552 Kumara',
        'Connectivity': 'Wired USB 2.0 (Gold-Plated Connector)', 
        'Key Layout': 'Tenkeyless 87 Keys',
        'Switch Type': 'Tactile Blue Mechanical Switches',
        'Warranty': '1 Year Official Redragon Brand Warranty' 
      },
      affiliateUrl: 'https://amazon.in',
      productType: 'affiliate',
      isActive: true,
      tags: ['redragon', 'mechanical', 'keyboard', 'tkl', 'typegear'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const fetchProduct = useCallback(async (productSlug: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await productAPI.getProductBySlug(productSlug);
      setProduct(data);

      if (data.category) {
        try {
          const relatedResponse = await productAPI.getProductsByCategory(data.category, 1, 8);
          const filteredRelated = relatedResponse.products
            .filter((p: Product) => p._id !== data._id && p.isActive)
            .slice(0, 4);
          setRelatedProducts(filteredRelated);
        } catch {
          setRelatedProducts(sampleProducts);
        }
      } else {
        setRelatedProducts(sampleProducts);
      }
    } catch {
      const foundSample = sampleProducts.find(p => p.slug === productSlug || p._id === productSlug);
      if (foundSample) {
        setProduct(foundSample);
        setRelatedProducts(sampleProducts.filter(p => (p.slug || p._id) !== productSlug));
        setError(null);
      } else {
        setError('Failed to load product details. Please check back later.');
      }
    } finally {
      setLoading(false);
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
    trackEvent('buy_button_click', {
      product_id: product?._id,
      product_name: product?.title,
      product_vendor: product?.vendor,
      product_price: product?.discountedPrice
    });
  }, [product]);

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
          <title>Product Not Found - TypeGear Store</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="error-message">
          <h2>Product Not Found</h2>
          <p>{error || 'The product you are looking for does not exist.'}</p>
          <Link to="/typegear" className="back-button">
            <FontAwesomeIcon icon={faArrowLeft} /> Back to TypeGear Store
          </Link>
        </div>
      </div>
    );
  }

  const videoUrl = (product as any)?.demoVideoUrl || (product as any)?.videoUrl;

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
          <button 
            className={`lightbox-tab ${activeModalTab === 'videos' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('videos')}
          >
            DEMO VIDEO &amp; SOUND TEST
          </button>
        </div>

        <div className="amazon-lightbox-body">
          <div className="amazon-lightbox-main-stage">
            {activeModalTab === 'images' ? (
              <img src={product.images[selectedImageIndex]} alt={product.title} loading="lazy" />
            ) : videoUrl ? (
              (videoUrl.toLowerCase().endsWith('.mp4') || videoUrl.toLowerCase().endsWith('.webm') || videoUrl.toLowerCase().endsWith('.ogg') || videoUrl.startsWith('data:video/') || !videoUrl.includes('.') || (!videoUrl.includes('youtube') && !videoUrl.includes('youtu.be') && !videoUrl.includes('vimeo'))) ? (
                <video 
                  src={videoUrl} 
                  controls 
                  style={{ width: '100%', height: '100%', borderRadius: '8px', background: '#000' }}
                />
              ) : (
                <iframe
                  src={videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') 
                    ? videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')
                    : videoUrl}
                  title="Product Demo Video"
                  style={{ width: '100%', height: '100%', border: 'none', borderRadius: '8px' }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )
            ) : (
              <div style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                <FontAwesomeIcon icon={faPlayCircle} style={{ fontSize: '48px', color: '#2563eb', marginBottom: '12px' }} />
                <h4 style={{ margin: '0 0 6px', color: '#0f172a' }}>Official Typing &amp; Tactile Sound Test Video</h4>
                <p style={{ margin: 0, fontSize: '13px' }}>Simulating real exam hall key travel and tactile switch response.</p>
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
                  <img src={image} alt={`Thumbnail ${index + 1}`} loading="lazy" />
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
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <link rel="canonical" href={`https://typinghub.in/products/${product.slug || product._id}`} />
        <meta property="og:title" content={`${product.title} — TypeGear Store`} />
        <meta property="og:description" content={product.description || ''} />
        {product.images?.[0] && <meta property="og:image" content={product.images[0]} />}
        <meta property="og:url" content={`https://typinghub.in/products/${product.slug || product._id}`} />
        <meta property="og:type" content="product" />
      </Helmet>

      <div className="product-detail-page">
        
        {/* ── TOP TRUST MICRO-BAR ── */}
        <div className="pd-top-trust-bar">
          <div className="pd-trust-bar-item">
            <FontAwesomeIcon icon={faTruck} />
            <span>Fast Dispatch &amp; Free Express Delivery Across India</span>
          </div>
          <div className="pd-trust-bar-item font-highlight">
            <FontAwesomeIcon icon={faAward} />
            <span>TCS iON &amp; NTA Exam Approved Standard</span>
          </div>
          <div className="pd-trust-bar-item">
            <FontAwesomeIcon icon={faShieldAlt} />
            <span>100% Genuine Gear &amp; Official Warranty</span>
          </div>
        </div>

        {/* ── BREADCRUMB ── */}
        <div className="pd-breadcrumb-wrap">
          <div className="pd-breadcrumb">
            <Link to="/typegear">TypeGear Store</Link>
            <span className="sep">/</span>
            <span className="cat-name">{product.category ? product.category.toUpperCase() : 'PERIPHERALS'}</span>
            <span className="sep">/</span>
            <span className="curr-title">{product.title}</span>
          </div>
        </div>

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
                    src={product.images[0] || '/images/Main_LOGO.webp'}
                    alt={product.title}
                    className="pd-main-stage-img no-modal"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/Main_LOGO.webp'; }}
                    loading="lazy"
                  />
                </div>

                {/* Sub-Section B: Angle & Detail View (Selected Gallery Angle - Opens Lightbox Modal) */}
                <div className="pd-subpart-box secondary-view clickable-modal" onClick={openImageZoom}>
                  <span className="pd-subpart-tag">Angle &amp; Detail View</span>
                  <img
                    src={
                      product.images.length > 1
                        ? (selectedImageIndex === 0 ? product.images[1] : product.images[selectedImageIndex])
                        : product.images[0] || '/images/Main_LOGO.webp'
                    }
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
                <button 
                  className={`pd-part2-tab ${activeMediaTab === 'video' ? 'active' : ''}`}
                  onClick={() => setActiveMediaTab('video')}
                >
                  <FontAwesomeIcon icon={faPlayCircle} /> Video &amp; Sound Demo
                </button>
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
                        <img src={image} alt={`${product.title} thumb ${index + 1}`} loading="lazy" />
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
                    <strong>Official Product Video &amp; Sound Test</strong>
                    <span>Click to watch HD Video Demo</span>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* ── RIGHT COLUMN: DETAILS & DUAL CTA (Enclosed inside White Card Container) ── */}
          <div className="pd-info-card-wrapper">
            <div className="pd-info-column">
              
              {/* Vendor & Stock Badge */}
              <div className="pd-brand-header">
                <span className="pd-brand-tag">
                  <FontAwesomeIcon icon={faTag} /> Visit the {product.productType === 'self' ? 'TypeGear Official' : (product.vendor === 'other' ? (product.sellerName || 'Seller') : (product.vendor === 'flipkart' ? 'Flipkart' : 'Amazon'))} Store
                </span>
                <span className="pd-stock-pill">✓ In Stock</span>
              </div>

              {/* Product Title */}
              <h1 className="pd-product-title">{product.title}</h1>

              {/* Ratings & Exam Benchmark Row */}
              <div className="pd-ratings-wrapper">
                <div className="pd-stars-wrap">
                  {[...Array(5)].map((_, i) => (
                    <FontAwesomeIcon
                      key={i}
                      icon={faStar}
                      className={i < Math.floor(product.rating) ? 'star-gold' : 'star-muted'}
                    />
                  ))}
                </div>
                <span className="pd-rating-val">{product.rating}</span>
                <span className="pd-reviews-count">({product.reviewCount.toLocaleString()} ratings)</span>
                
                <div className="pd-exam-badge-lockup">
                  <span className="pd-exam-badge">
                    <FontAwesomeIcon icon={faCheck} style={{ color: '#10b981' }} /> Verified Exam Standard
                  </span>
                  <span className="pd-popular-choice-tag">Popular Choice</span>
                </div>
              </div>

              {/* Price Section */}
              <div className="pd-pricing-wrapper">
                <div className="pd-price-row-main">
                  <span className="pd-discount-pill-large">-{discountPercentage}%</span>
                  <div className="pd-price-val-group">
                    <span className="pd-price-currency">₹</span>
                    <span className="pd-price-discounted">{product.discountedPrice.toLocaleString()}{isAffiliate ? '*' : ''}</span>
                  </div>
                  {product.originalPrice > product.discountedPrice && (
                    <span className="pd-price-mrp">M.R.P.: ₹{product.originalPrice.toLocaleString()}</span>
                  )}
                  {savings > 0 && (
                    <span className="pd-savings-pill">You save ₹{savings.toLocaleString()}</span>
                  )}
                </div>
                <p className="pd-tax-note">
                  {isAffiliate ? 'Inclusive of all taxes. Price on merchant site may vary.' : 'Inclusive of all taxes. Free Express Shipping across India.'}
                </p>
                {isAffiliate && (
                  <p className="pd-affiliate-footnote" style={{ fontSize: '11.5px', color: '#64748b', margin: '6px 0 0 0', fontStyle: 'italic', lineHeight: '1.4' }}>
                    *Price and availability are subject to change. Click the link below to view current pricing and seller deals.
                  </p>
                )}
              </div>

              {/* Special Offers Block */}
              <div className="pd-offers-container">
                <div className="pd-offer-card">
                  <div className="pd-offer-head">
                    <FontAwesomeIcon icon={faPercent} className="pd-offer-icon" />
                    <strong>Bank Offer</strong>
                  </div>
                  <p>Upto ₹500 instant discount on select bank cards.</p>
                </div>
                <div className="pd-offer-card">
                  <div className="pd-offer-head">
                    <FontAwesomeIcon icon={faTag} className="pd-offer-icon" />
                    <strong>Partner Offer</strong>
                  </div>
                  <p>Get GST invoice &amp; save up to 28% on business purchases.</p>
                </div>
                {product.couponCode && (
                  <div className="pd-offer-card coupon-offer" style={{ border: '1px dashed #ea580c', background: '#fff7ed' }}>
                    <div className="pd-offer-head">
                      <FontAwesomeIcon icon={faTag} className="pd-offer-icon" style={{ color: '#ea580c' }} />
                      <strong style={{ color: '#ea580c' }}>Promo Offer</strong>
                    </div>
                    <p>Use code <strong style={{ color: '#1e3a8a', background: '#e0f2fe', padding: '2px 6px', borderRadius: '4px', fontSize: '11.5px', border: '1px solid #bae6fd' }}>{product.couponCode}</strong> at checkout to save <strong>{product.couponType === 'percentage' ? `${product.couponDiscount}%` : `₹${product.couponDiscount}`}</strong> on this item!</p>
                  </div>
                )}
              </div>

              {/* ── DUAL SALES MODEL CTA SECTION ── */}
              <div className="pd-cta-container">
                {isAffiliate ? (
                  /* AFFILIATE FLOW: Single Market Button */
                  <>
                    <div className="pd-cta-wrapper">
                      <a 
                        href={affiliateUrl} 
                        target="_blank" 
                        rel="nofollow sponsored noopener noreferrer"
                        className={`pd-btn-market-primary ${product.vendor === 'amazon' ? 'amazon-theme' : 'market-theme'}`}
                        onClick={handleBuyClick}
                      >
                        <span>{getAffiliateBuyLabel(product).replace('Buy on', 'Buy Now on')}</span>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="pd-ext-link-icon" />
                      </a>

                      <button 
                        className={`pd-wishlist-circle-btn ${isWishlisted ? 'active' : ''}`}
                        onClick={() => setIsWishlisted(!isWishlisted)}
                        title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                      >
                        <FontAwesomeIcon icon={faHeart} />
                      </button>
                    </div>

                    <p className="pd-trust-microcopy">
                      <FontAwesomeIcon icon={faLock} style={{ color: '#10b981' }} />
                      Secure Transaction • Verified {product.vendor === 'other' ? (product.sellerName || 'Seller') : (product.vendor === 'flipkart' ? 'Flipkart' : 'Amazon')} Listing
                    </p>
                  </>
                ) : (
                  /* IN-HOUSE DIRECT FLOW */
                  <>
                    <div className="pd-cta-wrapper">
                      <div className="pd-qty-box">
                        <span className="pd-qty-lbl">Qty:</span>
                        <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                          <option value={4}>4</option>
                          <option value={5}>5</option>
                        </select>
                      </div>

                      <button 
                        className="pd-btn-primary-dark"
                        onClick={async () => {
                          const isAff = product.productType === 'affiliate' || Boolean(product.affiliateUrl && product.productType !== 'self');
                          if (isAff) {
                            // window.open() honours the javascript: scheme too.
                            const targetBuyUrl = safeExternalUrl(
                              getTrackedAffiliateUrl(product.buyUrl || product.affiliateUrl || '', product.slug, 'affiliate'),
                              ''
                            );
                            if (targetBuyUrl) {
                              window.open(targetBuyUrl, '_blank', 'noopener,noreferrer');
                            }
                            return;
                          }
                          try {
                            const saved = localStorage.getItem('typegear_cart_items');
                            let items: any[] = saved ? JSON.parse(saved) : [];
                            const existingIdx = items.findIndex(it => (it.product._id || it.product.slug) === (product._id || product.slug));
                            if (existingIdx > -1) {
                              items[existingIdx].quantity = Number(items[existingIdx].quantity || 0) + Number(quantity || 0);
                            } else {
                              items.push({ product, quantity: Number(quantity) || 1 });
                            }
                            localStorage.setItem('typegear_cart_items', JSON.stringify(items));

                            const token = getAccessToken();
                            if (token) {
                              await cartAPI.syncCart(
                                items.map(i => ({ productId: i.product._id || i.product.id, quantity: i.quantity })),
                                token
                              );
                            }
                            alert(`🛒 Added ${quantity} x "${product.title}" to Cart!`);
                          } catch (err) {
                            console.error('Cart add error:', err);
                          }
                        }}
                      >
                        <FontAwesomeIcon icon={faShoppingCart} />
                        <span>{product.productType === 'vendor' ? 'Add to Cart (Seller)' : 'Add to Cart'}</span>
                      </button>

                      <button 
                        className="pd-btn-secondary-direct"
                        onClick={() => alert(`⚡ Proceeding to Checkout...`)}
                      >
                        <FontAwesomeIcon icon={faBolt} />
                        <span>{product.productType === 'vendor' ? 'Buy from Seller' : 'Buy Now'}</span>
                      </button>

                      <button 
                        className={`pd-wishlist-circle-btn ${isWishlisted ? 'active' : ''}`}
                        onClick={() => setIsWishlisted(!isWishlisted)}
                        title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                      >
                        <FontAwesomeIcon icon={faHeart} />
                      </button>
                    </div>

                    <p className="pd-trust-microcopy">
                      <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#10b981' }} />
                      {product.productType === 'vendor' ? `Sold & Fulfilled by ${product.sellerName || 'Local Seller'}` : 'Official TypeGear Product'} • 7 Days Easy Return
                    </p>
                  </>
                )}
              </div>

              {/* 4-Card Genuine Guarantee Grid */}
              <div className="pd-trust-grid-cards">
                <div className="pd-trust-card">
                  <div className="pd-trust-card-icon"><FontAwesomeIcon icon={faUndo} /></div>
                  <div>
                    <strong>7 Days Replacement</strong>
                    <span>Easy returns</span>
                  </div>
                </div>

                <div className="pd-trust-card">
                  <div className="pd-trust-card-icon"><FontAwesomeIcon icon={faTruck} /></div>
                  <div>
                    <strong>Express Delivery</strong>
                    <span>Fast dispatch</span>
                  </div>
                </div>

                <div className="pd-trust-card">
                  <div className="pd-trust-card-icon"><FontAwesomeIcon icon={faShieldAlt} /></div>
                  <div>
                    <strong>Brand Warranty</strong>
                    <span>Official coverage</span>
                  </div>
                </div>

                <div className="pd-trust-card">
                  <div className="pd-trust-card-icon"><FontAwesomeIcon icon={faCheckCircle} /></div>
                  <div>
                    <strong>100% Genuine</strong>
                    <span>Verified seller product</span>
                  </div>
                </div>
              </div>

              {/* Accordion Section */}
              <div className="pd-accordion-section">
                
                {/* Accordion 1: Overview */}
                <div className="pd-accordion-item">
                  <button className="pd-accordion-header" onClick={() => setOpenOverview(!openOverview)}>
                    <span>Product Overview</span>
                    <FontAwesomeIcon icon={openOverview ? faChevronUp : faChevronDown} className="pd-acc-arrow" />
                  </button>
                  {openOverview && (
                    <div className="pd-accordion-body">
                      <p>{product.description}</p>
                    </div>
                  )}
                </div>

                {/* Accordion 2: Key Features */}
                <div className="pd-accordion-item">
                  <button className="pd-accordion-header" onClick={() => setOpenFeatures(!openFeatures)}>
                    <span>Key Features</span>
                    <FontAwesomeIcon icon={openFeatures ? faChevronUp : faChevronDown} className="pd-acc-arrow" />
                  </button>
                  {openFeatures && (
                    <div className="pd-accordion-body">
                      <ul className="pd-acc-bullets">
                        {product.features.map((feat, i) => (
                          <li key={i}>{feat}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Accordion 3: Specifications */}
                {product.specs && Object.keys(product.specs).length > 0 && (
                  <div className="pd-accordion-item">
                    <button className="pd-accordion-header" onClick={() => setOpenSpecs(!openSpecs)}>
                      <span>Technical Specifications</span>
                      <FontAwesomeIcon icon={openSpecs ? faChevronUp : faChevronDown} className="pd-acc-arrow" />
                    </button>
                    {openSpecs && (
                      <div className="pd-accordion-body">
                        <table className="pd-acc-specs-table">
                          {<tbody>
                            {Object.entries(product.specs).map(([k, v]) => (
                              <tr key={k}>
                                <td className="pd-acc-key">{k}</td>
                                <td className="pd-acc-val">{v}</td>
                              </tr>
                            ))}
                          </tbody>}
                        </table>
                      </div>
                    )}
                  </div>
                )}

              </div>

            </div>
          </div>

        </div>

        {/* ── BOTTOM SIMILAR PRODUCTS GRID ── */}
        <section className="pd-similar-section">
          <h2>Customers Also Viewed &amp; Recommended Gear</h2>
          <div className="pd-similar-grid">
            {relatedProducts.map((relProduct) => (
              <Suspense fallback={<div className="pd-card-placeholder">Loading...</div>} key={relProduct.slug || relProduct._id}>
                <ProductCard product={relProduct} />
              </Suspense>
            ))}
          </div>
        </section>

        {/* ── LEGAL AFFILIATE DISCLAIMER BLOCK ── */}
        {isAffiliate && (
          <section className="pd-affiliate-disclaimer" style={{ borderTop: '1px solid #e2e8f0', marginTop: '48px', padding: '24px 0', color: '#64748b', fontSize: '12.5px', lineHeight: '1.6' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>
              <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#475569' }}>Affiliate Disclosure &amp; Compliance Statement:</p>
              <p style={{ margin: 0 }}>
                TypingHub.in is a participant in the Amazon Services LLC Associates Program and Flipkart Affiliate Program. As an Amazon Associate, we earn commissions from qualifying purchases made through links on this website. 
                All product prices, availability, and promotional offers are accurate at the time of check but are subject to change. Any price, warranty, or availability details displayed on the merchant site at the time of purchase will apply.
              </p>
            </div>
          </section>
        )}

      </div>

      {showImageZoom && <ImageZoomModal />}
    </>
  );
};

export default ProductDetail;
