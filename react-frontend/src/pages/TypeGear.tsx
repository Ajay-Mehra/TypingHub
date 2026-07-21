import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, faKeyboard, faLightbulb, faChair, 
  faHeadphones, faBook, faLaptop, faShieldAlt, 
  faQuestionCircle, faRocket, faShoppingCart, faTrash,
  faPlus, faMinus, faUser, faSignOutAlt, faTimes, faCheck,
  faChevronLeft, faChevronRight, faTruckFast, faTag, faAward
} from '@fortawesome/free-solid-svg-icons';
import ProductCard from '../components/ProductCard/ProductCard';
import { Product } from '../types/Product';
import { productAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import UserAuthModal from '../components/Auth/UserAuthModal';
import './TypeGear.css';

interface CartItem {
	product: Product;
	quantity: number;
}

const HERO_SLIDES = [
  {
    id: 1,
    tag: 'VERIFIED PARTNERS',
    title: 'Amazon & Flipkart Deals',
    subtitle: '100% Genuine Direct Store Links',
    type: 'logos',
    logos: [
      { name: 'Amazon', img: '/images/amazon-logo.png' },
      { name: 'Flipkart', img: '/images/flipkart-logo.png' },
      { name: 'Meesho', img: '/images/Meesho-logo.png' }
    ]
  },
  {
    id: 2,
    tag: 'EXAM HIGHLIGHT',
    title: 'TCS iON Standard Keyboards',
    subtitle: 'SSC CGL, CHSL & RRB DEST Tested',
    type: 'badge',
    badgeText: '⚡ Full 45g-60g Key Travel Simulation'
  },
  {
    id: 3,
    tag: 'LIMITED DEALS',
    title: 'Up to 50% OFF Gear',
    subtitle: 'Ergonomic Memory Foam Wrist Rests',
    type: 'badge',
    badgeText: '🎁 Free Fast Delivery Included'
  },
  {
    id: 4,
    tag: 'STUDY MANUALS',
    title: 'Govt Exam Passage Guides',
    subtitle: 'Krutidev & Mangal Hindi Manuals',
    type: 'badge',
    badgeText: '📚 100+ Actual Exam Passages'
  }
];

const DEFAULT_MOCK_PRODUCTS: Product[] = [
  {
    _id: 'mock-1',
    slug: 'redragon-k552-mechanical-keyboard',
    title: 'Redragon K552 Kumara Mechanical Gaming Keyboard (Tactile Blue Switches)',
    affiliateUrl: 'https://www.amazon.in/dp/B016MAK38U',
    buyUrl: 'https://www.amazon.in/dp/B016MAK38U',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 3499,
    discountedPrice: 2299,
    currency: 'INR',
    description: 'Compact 87-key Tenkeyless mechanical keyboard with dust-proof blue switches. Perfect for building tactile feedback for SSC CGL and typing speed practice.',
    features: ['87 Key TKL Layout', 'Custom Mechanical Switches', 'RGB Rainbow Backlit', 'Double-shot Injection Keycaps'],
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'mechanical', 'tkl', 'redragon'],
    rating: 4.6,
    reviewCount: 3420,
    stockStatus: 'in-stock',
    stock: 25,
    sellerName: 'Redragon India',
    brand: 'Redragon',
    status: 'approved',
    priority: 1,
    isFeatured: true
  },
  {
    _id: 'mock-2',
    slug: 'hp-k1500-wired-keyboard',
    title: 'HP K1500 Full-Size Wired Membrane Keyboard (Official Exam Standard)',
    affiliateUrl: 'https://www.amazon.in/dp/B00N8NZU2C',
    buyUrl: 'https://www.amazon.in/dp/B00N8NZU2C',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 899,
    discountedPrice: 599,
    currency: 'INR',
    description: 'Official membrane keyboard design matching TCS iON and Government Exam Centers (SSC DEST, RRB NTPC). Essential for simulating exact exam hall keystroke feel.',
    features: ['Standard 104 Keys', 'Spill-resistant Design', 'Adjustable Legs', 'TCS iON Exam Layout Compatible'],
    category: 'keyboard',
    isActive: true,
    tags: ['keyboard', 'hp', 'exam-standard', 'membrane'],
    rating: 4.4,
    reviewCount: 1850,
    stockStatus: 'in-stock',
    stock: 50,
    sellerName: 'Amazon Retail',
    brand: 'HP',
    status: 'approved',
    priority: 2,
    isFeatured: true
  },
  {
    _id: 'mock-3',
    slug: 'keychron-k2-wireless-mechanical-keyboard',
    title: 'Keychron K2 Wireless Mechanical Keyboard (Gateron Brown Switches)',
    affiliateUrl: 'https://keychron.in/product/keychron-k2',
    buyUrl: 'https://keychron.in/product/keychron-k2',
    vendor: 'other',
    productType: 'vendor',
    images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 9999,
    discountedPrice: 7499,
    currency: 'INR',
    description: '75% Layout Bluetooth mechanical keyboard with Mac & Windows support. Ultra-smooth Gateron switches for comfortable long typing sessions.',
    features: ['Bluetooth 5.1 & Type-C', '4000mAh Long Battery', 'Gateron Brown Switches', '75% Compact Design'],
    category: 'keyboard',
    isActive: true,
    tags: ['keychron', 'wireless', 'gateron', 'premium'],
    rating: 4.8,
    reviewCount: 940,
    stockStatus: 'in-stock',
    stock: 12,
    sellerName: 'Keychron Official Store',
    sellerEmail: 'contact@keychron.in',
    brand: 'Keychron',
    status: 'approved',
    priority: 3,
    isFeatured: true
  },
  {
    _id: 'mock-4',
    slug: 'typegear-memory-foam-wrist-rest',
    title: 'TypeGear Pro Ergonomic Memory Foam Wrist Rest Pad for Keyboards',
    affiliateUrl: '#',
    buyUrl: 'https://typinghub.in/store/checkout',
    vendor: 'other',
    productType: 'self',
    images: ['https://images.unsplash.com/photo-1541140532154-b024d705b909?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 999,
    discountedPrice: 499,
    currency: 'INR',
    description: 'High-density memory foam wrist support cushion designed by TypingHub ergonomics lab to prevent carpal tunnel strain during intensive 15-minute typing speed tests.',
    features: ['Premium Memory Foam', 'Non-Slip Rubber Base', 'Sweat-resistant Breathable Cloth', 'Fits Full-size & TKL Keyboards'],
    category: 'wrist-rest',
    isActive: true,
    tags: ['wrist-rest', 'memory-foam', 'typegear', 'ergonomic'],
    rating: 4.9,
    reviewCount: 412,
    stockStatus: 'in-stock',
    stock: 100,
    sellerName: 'TypeGear Official',
    brand: 'TypeGear',
    status: 'approved',
    priority: 4,
    isFeatured: true
  },
  {
    _id: 'mock-5',
    slug: 'typegear-extended-desk-mat',
    title: 'TypeGear Speed Edition XL Extended Gaming Mouse Pad & Desk Mat (800x300mm)',
    affiliateUrl: '#',
    buyUrl: 'https://typinghub.in/store/checkout',
    vendor: 'other',
    productType: 'self',
    images: ['https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 1299,
    discountedPrice: 599,
    currency: 'INR',
    description: 'Extra-large anti-fray stitched desk pad. Provides maximum keyboard stability and smooth mouse glide for clean study desk organization.',
    features: ['800x300x3mm XL Surface', 'Stitched Anti-Fray Edges', 'Waterproof Coating', 'Heavy Rubber Base'],
    category: 'mouse',
    isActive: true,
    tags: ['mousepad', 'desk-mat', 'xl', 'typegear'],
    rating: 4.7,
    reviewCount: 230,
    stockStatus: 'in-stock',
    stock: 75,
    sellerName: 'TypeGear Official',
    brand: 'TypeGear',
    status: 'approved',
    priority: 5,
    isFeatured: false
  },
  {
    _id: 'mock-6',
    slug: 'ssc-cgl-typing-guide-book-2026',
    title: 'SSC CGL / CHSL Typing Test Passages & Accuracy Speed Mastery Guide Book',
    affiliateUrl: 'https://www.amazon.in/dp/B0987XYZ12',
    buyUrl: 'https://www.amazon.in/dp/B0987XYZ12',
    vendor: 'amazon',
    productType: 'affiliate',
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'],
    originalPrice: 499,
    discountedPrice: 299,
    currency: 'INR',
    description: 'Comprehensive practice manual containing 100+ actual SSC CGL DEST exam passages, keystroke error analysis techniques, and Krutidev/Mangal Hindi typing key charts.',
    features: ['100+ Exam-Pattern Passages', 'English & Hindi Krutidev Guides', 'Calculation Formulas for Net WPM', 'Error Penalty Rules Explained'],
    category: 'books',
    isActive: true,
    tags: ['books', 'ssc-cgl', 'typing-guide', 'exam-passages'],
    rating: 4.9,
    reviewCount: 890,
    stockStatus: 'in-stock',
    stock: 40,
    sellerName: 'ExamPrep Publications',
    brand: 'TypeGear',
    status: 'approved',
    priority: 6,
    isFeatured: true
  }
];

const TypeGear: React.FC = () => {
	const navigate = useNavigate();
	const { user, isAuthenticated, logout } = useAuth();
	
	const [searchTerm, setSearchTerm] = useState('');
	const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
	const [selectedCategory, setSelectedCategory] = useState<string>('all');
	const [sortBy, setSortBy] = useState<'featured' | 'name' | 'price-low' | 'price-high' | 'discount'>('featured');
	const [products, setProducts] = useState<Product[]>(DEFAULT_MOCK_PRODUCTS);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isSearching, setIsSearching] = useState(false);

	// Hero Banner Left Slider state
	const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

	// Auto-advance hero slides every 3.8 seconds
	useEffect(() => {
		const slideTimer = setInterval(() => {
			setCurrentHeroSlide(prev => (prev + 1) % HERO_SLIDES.length);
		}, 3800);
		return () => clearInterval(slideTimer);
	}, []);

	// Auth Modal & User Menu State
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	const [authModalType, setAuthModalType] = useState<'login' | 'register'>('login');
	const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

	// Cart State with localStorage persistence
	const [cartItems, setCartItems] = useState<CartItem[]>(() => {
		try {
			const saved = localStorage.getItem('typegear_cart_items');
			return saved ? JSON.parse(saved) : [];
		} catch {
			return [];
		}
	});
	const [isCartModalOpen, setIsCartModalOpen] = useState(false);
	const [toastMessage, setToastMessage] = useState<string | null>(null);

	// Save cart to localStorage whenever it changes
	useEffect(() => {
		try {
			localStorage.setItem('typegear_cart_items', JSON.stringify(cartItems));
		} catch (err) {
			console.error('Failed to save cart to localStorage:', err);
		}
	}, [cartItems]);

	const totalCartCount = useMemo(() => {
		return cartItems.reduce((acc, item) => acc + item.quantity, 0);
	}, [cartItems]);

	const totalCartPrice = useMemo(() => {
		return cartItems.reduce((acc, item) => acc + (item.product.discountedPrice * item.quantity), 0);
	}, [cartItems]);

	const handleAddToCart = (product: Product) => {
		setCartItems(prev => {
			const existingIndex = prev.findIndex(item => (item.product._id || item.product.slug) === (product._id || product.slug));
			if (existingIndex > -1) {
				const updated = [...prev];
				updated[existingIndex].quantity += 1;
				return updated;
			}
			return [...prev, { product, quantity: 1 }];
		});
		
		setToastMessage(`🛒 Added "${product.title.slice(0, 30)}..." to Cart!`);
		setTimeout(() => setToastMessage(null), 3000);
	};

	const handleUpdateQuantity = (productId: string, delta: number) => {
		setCartItems(prev => {
			return prev.map(item => {
				if ((item.product._id || item.product.slug) === productId) {
					const newQty = item.quantity + delta;
					return newQty > 0 ? { ...item, quantity: newQty } : null;
				}
				return item;
			}).filter(Boolean) as CartItem[];
		});
	};

	const handleRemoveFromCart = (productId: string) => {
		setCartItems(prev => prev.filter(item => (item.product._id || item.product.slug) !== productId));
	};

	// Debounce search term - wait 500ms after user stops typing
	useEffect(() => {
		if (searchTerm !== debouncedSearchTerm) {
			setIsSearching(true);
		}
		
		const timer = setTimeout(() => {
			setDebouncedSearchTerm(searchTerm);
			setIsSearching(false);
		}, 500);

		return () => clearTimeout(timer);
	}, [searchTerm, debouncedSearchTerm]);

	// Fetch products from API with graceful fallback to default products
	useEffect(() => {
		const fetchProducts = async () => {
			try {
				setLoading(true);
				setError(null);
				
				const params: any = {};
				if (selectedCategory !== 'all') params.category = selectedCategory;
				if (sortBy !== 'name') params.sortBy = sortBy;
				
				const response = await productAPI.getAllProducts(params);
				if (response.products && response.products.length > 0) {
					setProducts(response.products);
				} else {
					setProducts(DEFAULT_MOCK_PRODUCTS);
				}
			} catch (err) {
				console.log('Using default mock products:', err);
				setProducts(DEFAULT_MOCK_PRODUCTS);
				setError(null);
			} finally {
				setLoading(false);
			}
		};

		fetchProducts();
	}, [selectedCategory, sortBy]);

	// Client-side filtering & sorting
	const filteredProducts = useMemo(() => {
		let filtered = products.filter(product => {
			const searchLower = searchTerm.toLowerCase();
			const matchesTitle = product.title.toLowerCase().includes(searchLower);
			const matchesDescription = product.description?.toLowerCase().includes(searchLower);
			const matchesCategory = product.category.toLowerCase().includes(searchLower);
			const matchesVendor = product.vendor ? product.vendor.toLowerCase().includes(searchLower) : false;
			const matchesTags = product.tags?.some(tag => tag.toLowerCase().includes(searchLower));
			const matchesFeatures = product.features?.some(feature => feature.toLowerCase().includes(searchLower));
			
			return matchesTitle || matchesDescription || matchesCategory || matchesVendor || matchesTags || matchesFeatures;
		});

		switch (sortBy) {
			case 'featured':
				filtered.sort((a, b) => {
					if (a.isFeatured && !b.isFeatured) return -1;
					if (!a.isFeatured && b.isFeatured) return 1;
					if (a.priority !== b.priority) {
						return (a.priority || 100) - (b.priority || 100);
					}
					const discountA = ((a.originalPrice - a.discountedPrice) / a.originalPrice) * 100;
					const discountB = ((b.originalPrice - b.discountedPrice) / b.originalPrice) * 100;
					if (Math.abs(discountA - discountB) > 5) {
						return discountB - discountA;
					}
					return a.title.localeCompare(b.title);
				});
				break;
			case 'price-low':
				filtered.sort((a, b) => a.discountedPrice - b.discountedPrice);
				break;
			case 'price-high':
				filtered.sort((a, b) => b.discountedPrice - a.discountedPrice);
				break;
			case 'discount':
				filtered.sort((a, b) => {
					const discountA = ((a.originalPrice - a.discountedPrice) / a.originalPrice) * 100;
					const discountB = ((b.originalPrice - b.discountedPrice) / b.originalPrice) * 100;
					return discountB - discountA;
				});
				break;
			default:
				filtered.sort((a, b) => a.title.localeCompare(b.title));
		}

		return filtered;
	}, [products, searchTerm, sortBy]);

	const categories = [
		{ id: 'all', name: 'All Products', icon: faSearch },
		{ id: 'keyboard', name: 'Keyboards', icon: faKeyboard },
		{ id: 'mouse', name: 'Mouse & Pads', icon: faLaptop },
		{ id: 'wrist-rest', name: 'Wrist Rests', icon: faChair },
		{ id: 'lighting', name: 'Lighting', icon: faLightbulb },
		{ id: 'furniture', name: 'Furniture', icon: faChair },
		{ id: 'audio', name: 'Audio', icon: faHeadphones },
		{ id: 'books', name: 'Books & Guides', icon: faBook },
		{ id: 'accessories', name: 'Accessories', icon: faLaptop }
	];

	return (
		<div id="typegear-store-page">
			<Helmet>
				<title>TypeGear Store — Performance Keyboards, Wrist Rests &amp; Accessories | TypingHub</title>
				<meta name="description" content="TypeGear Store by TypingHub: Shop curated mechanical keyboards, ergonomic wrist rests, desk pads, and official government exam typing books." />
				<meta name="keywords" content="typegear, typing tools, keyboard, mechanical keyboard, ergonomic wrist rest, typing practice, Amazon, Flipkart, Meesho, typing speed, typing test, government exam typing" />
			</Helmet>
			
			{/* Professional Corporate Tech-Store Hero Banner */}
			<div className="typegear-hero-banner">
				<div className="typegear-hero-inner">
					{/* Top Header Bar: Store Quick Actions */}
					<div className="hero-top-utility" style={{ justifyContent: 'flex-end' }}>
						<div className="hero-top-actions">
							{/* Cart Button */}
							<button 
								className="hero-cart-pill" 
								onClick={() => setIsCartModalOpen(true)}
								title="View Shopping Cart"
							>
								<FontAwesomeIcon icon={faShoppingCart} className="cart-icon" />
								<span>Cart ({totalCartCount})</span>
								{totalCartPrice > 0 && (
									<span className="cart-price-badge">₹{totalCartPrice.toLocaleString('en-IN')}</span>
								)}
							</button>

							{/* User Account Button — Clicking logs out */}
							{isAuthenticated && user ? (
								<button 
									className="hero-user-pill user-logged-btn" 
									onClick={() => {
										if (window.confirm(`Log out from ${user.name || user.email || 'Account'}?`)) {
											logout();
										}
									}}
									title="Click to Log Out"
								>
									<FontAwesomeIcon icon={faUser} />
									<span>{user.name || user.email || 'My Account'}</span>
									<FontAwesomeIcon icon={faSignOutAlt} style={{ marginLeft: '4px', opacity: 0.8, fontSize: '11px' }} />
								</button>
							) : (
								<button 
									className="hero-user-pill login-btn"
									onClick={() => { setAuthModalType('login'); setIsAuthModalOpen(true); }}
								>
									<FontAwesomeIcon icon={faUser} />
									<span>Login / Register</span>
								</button>
							)}
						</div>
					</div>

					{/* Center Main Headline */}
					<div className="hero-main-content">
						<h1 className="hero-title">TypeGear Store — Performance Hardware &amp; Study Accessories</h1>
						<p className="hero-subhead">Curated Mechanical Keyboards, Ergonomic Memory Foam Wrist Rests, Desk Mats &amp; Govt Exam Books</p>
					</div>

					{/* Full-Width Interactive Slide Showcase Banner */}
					<div className="hero-full-slider">
						<button 
							onClick={() => setCurrentHeroSlide(prev => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
							className="slider-arrow-btn left"
							title="Previous Slide"
						>
							<FontAwesomeIcon icon={faChevronLeft} />
						</button>

						<div className="slider-banner-card">
							<div className="banner-details">
								<h3 className="banner-title">{HERO_SLIDES[currentHeroSlide].title}</h3>
								<p className="banner-subtitle">{HERO_SLIDES[currentHeroSlide].subtitle}</p>

								{HERO_SLIDES[currentHeroSlide].type === 'logos' && (
									<div className="vendor-logos-row hero-partner-logos">
										{HERO_SLIDES[currentHeroSlide].logos?.map(logo => (
											<div key={logo.name} className="vendor-logo-pill" title={`${logo.name} Direct Partner`}>
												<img src={logo.img} alt={logo.name} />
												<span>{logo.name}</span>
											</div>
										))}
									</div>
								)}

								{HERO_SLIDES[currentHeroSlide].type === 'badge' && (
									<div className="banner-highlight-pill">
										<span>{HERO_SLIDES[currentHeroSlide].badgeText}</span>
									</div>
								)}
							</div>
						</div>

						<button 
							onClick={() => setCurrentHeroSlide(prev => (prev + 1) % HERO_SLIDES.length)}
							className="slider-arrow-btn right"
							title="Next Slide"
						>
							<FontAwesomeIcon icon={faChevronRight} />
						</button>
					</div>

					{/* Slide Indicators */}
					<div className="hero-footer-trust" style={{ justifyContent: 'center' }}>
						<div className="slider-indicators">
							{HERO_SLIDES.map((slide, idx) => (
								<button 
									key={slide.id} 
									className={`indicator-pill ${idx === currentHeroSlide ? 'active' : ''}`}
									onClick={() => setCurrentHeroSlide(idx)}
								></button>
							))}
						</div>
					</div>
				</div>
			</div>

			{/* Sticky Filter & Search Bar */}
			<div className="search-section sticky-store-bar">
				<div className="search-container">
					{/* Category Pill Bar */}
					<div className="category-pill-bar">
						{categories.map(category => (
							<button
								key={category.id}
								className={`category-pill-btn ${selectedCategory === category.id ? 'active' : ''}`}
								onClick={() => setSelectedCategory(category.id)}
							>
								<FontAwesomeIcon icon={category.icon} className="pill-icon" />
								<span>{category.name}</span>
							</button>
						))}
					</div>

					<div className="search-input-wrapper">
						<div className="search-input-container">
							<FontAwesomeIcon icon={faSearch} className="search-icon-large" />
							<input
								type="text"
								placeholder="Search TypeGear — Keyboards, Wrist Rests, Mouse, Books, Amazon, Flipkart..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="search-input-large"
							/>
							{isSearching && (
								<div className="search-processing">
									<div className="search-spinner"></div>
								</div>
							)}
						</div>
						
						<div className="filters-right">
							<select
								value={sortBy}
								onChange={(e) => setSortBy(e.target.value as any)}
								className="sort-filter-right"
							>
								<option value="featured">⭐ Featured First</option>
								<option value="name">Sort by Title</option>
								<option value="price-low">Price: Low to High</option>
								<option value="price-high">Price: High to Low</option>
								<option value="discount">Best Discount %</option>
							</select>
						</div>
					</div>

					{searchTerm && (
						<div className="search-results">
							<span>{filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found</span>
						</div>
					)}
				</div>
			</div>

			{/* Products Grid */}
			<div className="products-container">
				{error && (
					<div className="error-message">
						<p>{error}</p>
					</div>
				)}
				
				{loading ? (
					<div className="products-grid">
						{Array.from({ length: 8 }).map((_, i) => (
							<div key={i} className="product-card-skeleton">
								<div className="skeleton-img"></div>
								<div className="skeleton-body">
									<div className="skeleton-line short"></div>
									<div className="skeleton-line title"></div>
									<div className="skeleton-line title"></div>
									<div className="skeleton-line price"></div>
									<div className="skeleton-btn"></div>
								</div>
							</div>
						))}
					</div>
				) : filteredProducts.length > 0 ? (
					<div className="products-grid">
						{filteredProducts.map(product => (
							<ProductCard 
								key={product.slug || product._id} 
								product={product} 
								onAddToCart={handleAddToCart}
							/>
						))}
					</div>
				) : (
					<div className="no-products">
						<FontAwesomeIcon icon={faSearch} className="no-products-icon" />
						<h3>No products found for "{searchTerm}"</h3>
						<p>Try adjusting your search keywords or select another category filter.</p>
						<button 
							className="btn details-btn" 
							style={{ marginTop: '12px' }}
							onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}
						>
							Reset All Filters
						</button>
					</div>
				)}
			</div>

			{/* Upgraded Buyers Guide Section — Modern 4-Card Grid */}
			<section className="resources-section-clean" style={{ marginTop: '16px' }}>
				<h2 className="home-section-heading">
					<FontAwesomeIcon icon={faKeyboard} className="home-section-icon" style={{ color: '#ea580c' }} />
					Choosing the Right Keyboard for Government Typing Exams
				</h2>
				<p className="home-section-subtext">Expert guidelines on key actuation force, keycap profiles, and membrane vs mechanical switches for DEST &amp; NTPC exams.</p>

				<div className="why-grid-container" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
					<div className="why-feature-pill-card" style={{ borderTop: '4px solid #2563eb' }}>
						<span className="why-pill-badge" style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>EXAM CENTER STANDARD</span>
						<h4>Membrane Keyboards</h4>
						<p>Rubber dome actuation matching <strong>TCS iON exam centers</strong> (SSC DEST &amp; RRB NTPC). Requires full key press to simulate real exam hall resistance.</p>
					</div>

					<div className="why-feature-pill-card" style={{ borderTop: '4px solid #ea580c' }}>
						<span className="why-pill-badge" style={{ background: '#fff7ed', color: '#ea580c', border: '1px solid #ffedd5' }}>HOME SPEED PRACTICE</span>
						<h4>Tactile Blue/Brown Switches</h4>
						<p>Crisp tactile bump at actuation point. Recommended for building finger placement muscle memory and rhythmic key press speed at home.</p>
					</div>

					<div className="why-feature-pill-card" style={{ borderTop: '4px solid #16a34a' }}>
						<span className="why-pill-badge" style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>MARATHON ERGONOMICS</span>
						<h4>Linear Red Switches</h4>
						<p>Smooth keypress without tactile bump. Extremely low actuation force (45g) to eliminate wrist &amp; finger fatigue during 15-min speed marathons.</p>
					</div>

					<div className="why-feature-pill-card" style={{ borderTop: '4px solid #9333ea' }}>
						<span className="why-pill-badge" style={{ background: '#faf5ff', color: '#9333ea', border: '1px solid #e9d5ff' }}>TYPINGHUB TESTING INDEX</span>
						<h4>Lab Evaluation Criteria</h4>
						<p>Tested on 3 key metrics: <strong>Actuation Force</strong>, <strong>Keycap Spacing</strong> (preventing accidental double taps), and <strong>500,000+ Keystroke Durability</strong>.</p>
					</div>
				</div>
			</section>

			{/* Why Choose TypeGear */}
			<section className="why-typinghub-section" style={{ marginTop: '16px' }}>
				<h2 className="home-section-heading">
					<FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" style={{ color: '#2563eb' }} />
					Why Choose TypeGear Products?
				</h2>
				<p className="home-section-subtext">Curated hardware and study gear tested specifically for government typing exam candidates</p>

				<div className="why-grid-container" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
					<div className="why-feature-pill-card" style={{ borderLeft: '4px solid #2563eb' }}>
						<span className="why-pill-badge" style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>EXAM TESTED</span>
						<h4>Govt Exam Standard</h4>
						<p>Keyboards and accessories selected to match TCS iON, SSC, and RRB NTPC testing center standards.</p>
					</div>

					<div className="why-feature-pill-card" style={{ borderLeft: '4px solid #16a34a' }}>
						<span className="why-pill-badge" style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>VERIFIED PARTNERS</span>
						<h4>100% Genuine Products</h4>
						<p>Direct links to verified sellers on Amazon, Flipkart, Meesho, and TypeGear Official Store.</p>
					</div>

					<div className="why-feature-pill-card" style={{ borderLeft: '4px solid #ea580c' }}>
						<span className="why-pill-badge" style={{ background: '#fff7ed', color: '#ea580c', border: '1px solid #ffedd5' }}>ERGONOMICS</span>
						<h4>Strain-Free Practice</h4>
						<p>High-density wrist cushions and anti-slip desk pads to prevent wrist fatigue during 15-min tests.</p>
					</div>

					<div className="why-feature-pill-card" style={{ borderLeft: '4px solid #9333ea' }}>
						<span className="why-pill-badge" style={{ background: '#faf5ff', color: '#9333ea', border: '1px solid #e9d5ff' }}>BEST DISCOUNTS</span>
						<h4>Exclusive Deals</h4>
						<p>Hand-picked discounts up to 50% OFF on essential mechanical keyboards and study guides.</p>
					</div>
				</div>
			</section>

			{/* Frequently Asked Questions */}
			<section className="faq-section-clean" style={{ marginTop: '16px' }}>
				<h2 className="home-section-heading">
					<FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
					Frequently Asked Questions
				</h2>
				<p className="home-section-subtext">Find quick answers to common queries regarding TypeGear orders, shipping, and affiliate links.</p>

				<div className="faq-grid-clean">
					<div className="faq-card-clean">
						<div className="faq-card-header">
							<span className="faq-pill">SHIPPING</span>
							<h3>Shipping time kitna lagta hai?</h3>
						</div>
						<p className="faq-answer-clean">
							Amazon / Flipkart products ke liye 1–3 business days mein delivery hoti hai. TypeGear Direct products 2–4 days mein delivered hote hain.
						</p>
					</div>

					<div className="faq-card-clean">
						<div className="faq-card-header">
							<span className="faq-pill">AFFILIATE</span>
							<h3>Kya extra charge pay karna padta hai?</h3>
						</div>
						<p className="faq-answer-clean">
							Bilkul nahi! Affiliate links se khareedne par aapko exact same price (aur exclusive discount) milta hai.
						</p>
					</div>

					<div className="faq-card-clean">
						<div className="faq-card-header">
							<span className="faq-pill">EXAM READY</span>
							<h3>SSC CGL / RRB exam ke liye konsa keyboard best hai?</h3>
						</div>
						<p className="faq-answer-clean">
							Standard membrane full-size keyboards (HP K1500 / Dell KB216) exam hall simulation ke liye best hain.
						</p>
					</div>

					<div className="faq-card-clean">
						<div className="faq-card-header">
							<span className="faq-pill">RETURN</span>
							<h3>Return policy kya hai?</h3>
						</div>
						<p className="faq-answer-clean">
							Amazon / Flipkart purchases par standard 7-day replacement guarantee hoti hai. TypeGear Direct products par 7-day hassle-free returns hain.
						</p>
					</div>
				</div>
			</section>

			{/* Aspirants Community */}
			<section className="achievements-section-clean" style={{ marginTop: '16px' }}>
				<h2 className="home-section-heading">
					<FontAwesomeIcon icon={faKeyboard} className="home-section-icon" style={{ color: '#2563eb' }} />
					Join Government Exam Typing Aspirants
				</h2>
				<p className="home-section-subtext">Connect with thousands of candidates preparing for SSC, RRB, and State Typing exams.</p>

				<div className="lt-groups-grid-clean" style={{ marginTop: '16px' }}>
					<div className="lt-group-card-clean telegram">
						<div className="lt-group-icon-clean telegram">
							<FontAwesomeIcon icon={faRocket} />
						</div>
						<div className="lt-group-text-clean">
							<h3>Telegram Official Channel</h3>
							<p>Daily passage PDFs, hardware recommendations, exam updates &amp; speed tips.</p>
						</div>
						<a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn telegram">
							Join Telegram
						</a>
					</div>

					<div className="lt-group-card-clean whatsapp">
						<div className="lt-group-icon-clean whatsapp">
							<FontAwesomeIcon icon={faShieldAlt} />
						</div>
						<div className="lt-group-text-clean">
							<h3>WhatsApp Official Channel</h3>
							<p>Daily practice reminders, product deal alerts &amp; quick resolution support.</p>
						</div>
						<a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn whatsapp">
							Join WhatsApp
						</a>
					</div>
				</div>
			</section>

			{/* Affiliate & Trademark Disclosure */}
			<div className="affiliate-disclosure" style={{ marginTop: '16px' }}>
				<p>
					<strong>Affiliate Disclosure:</strong> This page contains affiliate links. 
					We may earn a commission when you purchase through these links at no extra cost to you.
				</p>
				<p style={{ marginTop: '6px', fontSize: '12px', opacity: 0.9 }}>
					All trademarks, logos, and brand names belong to their respective owners and are used solely for identification, educational, informational, or affiliate purposes. TypingHub is not affiliated with or endorsed by these organizations.
				</p>
			</div>

			{/* Toast Notification */}
			{toastMessage && (
				<div className="typegear-toast">
					<span>{toastMessage}</span>
				</div>
			)}

			{/* TypeGear Shopping Cart Modal */}
			{isCartModalOpen && (
				<div className="cart-modal-overlay" onClick={() => setIsCartModalOpen(false)}>
					<div className="cart-modal-container" onClick={e => e.stopPropagation()}>
						<div className="cart-modal-header">
							<h3>🛒 TypeGear Cart ({totalCartCount})</h3>
							<button className="cart-close-btn" onClick={() => setIsCartModalOpen(false)}>×</button>
						</div>

						<div className="cart-modal-body">
							{cartItems.length === 0 ? (
								<div className="empty-cart-view">
									<FontAwesomeIcon icon={faShoppingCart} className="empty-cart-icon" />
									<p className="empty-title">Your TypeGear Cart is Empty</p>
									<p className="empty-sub">Browse keyboards, wrist rests, and study guides above and click "Add to Cart".</p>
								</div>
							) : (
								<div className="cart-items-list">
									{cartItems.map((item) => (
										<div key={item.product._id || item.product.slug} className="cart-item-row">
											<img 
												src={item.product.images[0] || '/images/Main_LOGO.webp'} 
												alt={item.product.title} 
												className="cart-item-img"
												onError={(e) => { e.currentTarget.src = '/images/Main_LOGO.webp'; }}
											/>
											<div className="cart-item-details">
												<h4 className="cart-item-title">{item.product.title}</h4>
												<div className="cart-item-price-row">
													<span className="cart-price">₹{item.product.discountedPrice * item.quantity}</span>
													{item.product.originalPrice > item.product.discountedPrice && (
														<span className="cart-mrp">₹{item.product.originalPrice * item.quantity}</span>
													)}
												</div>
											</div>
											<div className="cart-item-actions">
												<div className="quantity-stepper">
													<button onClick={() => handleUpdateQuantity(item.product._id || item.product.slug, -1)}>
														<FontAwesomeIcon icon={faMinus} />
													</button>
													<span>{item.quantity}</span>
													<button onClick={() => handleUpdateQuantity(item.product._id || item.product.slug, 1)}>
														<FontAwesomeIcon icon={faPlus} />
													</button>
												</div>
												<button 
													className="cart-remove-btn" 
													onClick={() => handleRemoveFromCart(item.product._id || item.product.slug)}
													title="Remove Item"
												>
													<FontAwesomeIcon icon={faTrash} />
												</button>
											</div>
										</div>
									))}
								</div>
							)}
						</div>

						{cartItems.length > 0 && (
							<div className="cart-modal-footer">
								<div className="cart-total-row">
									<span>Total Payable:</span>
									<span className="total-amount">₹{totalCartPrice.toLocaleString('en-IN')}</span>
								</div>
								<button 
									className="checkout-btn" 
									onClick={() => {
										alert(`🎉 Order Initiated for ₹${totalCartPrice}! Proceeding to secure TypeGear checkout.`);
										setIsCartModalOpen(false);
									}}
								>
									<span>Proceed to Secure Checkout</span>
									<FontAwesomeIcon icon={faCheck} />
								</button>
							</div>
						)}
					</div>
				</div>
			)}

			{/* Shared Platform User Authentication Modal */}
			<UserAuthModal
				isOpen={isAuthModalOpen}
				onClose={() => setIsAuthModalOpen(false)}
				modalType={authModalType}
				redirectOnSuccess={false}
			/>
		</div>
	);
};

export default TypeGear;
