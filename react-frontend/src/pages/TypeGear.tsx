import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
	faSearch, faKeyboard, faLightbulb, faChair,
	faHeadphones, faBook, faLaptop, faShieldAlt,
	faQuestionCircle, faRocket, faShoppingCart, faTrash,
	faPlus, faMinus, faUser, faSignOutAlt, faTimes, faCheck,
	faChevronLeft, faChevronRight, faTruckFast, faTag, faAward, faMapMarkerAlt, faBox,
	faChevronDown, faGraduationCap, faBoxOpen, faCreditCard, faExternalLinkAlt
} from '@fortawesome/free-solid-svg-icons';
import ProductCard from '../components/ProductCard/ProductCard';
import { Product } from '../types/Product';
import { productAPI, cartAPI, orderAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { getAccessToken } from '../utils/authToken';
import UserAuthModal from '../components/Auth/UserAuthModal';
import ExpressCheckoutModal from '../components/Checkout/ExpressCheckoutModal';
import './TypeGear.css';

interface CartItem {
	product: Product;
	quantity: number;
}

const TRUST_PERKS = [
	{ icon: faKeyboard, text: 'TCS iON Exam Standard' },
	{ icon: faShieldAlt, text: '100% Genuine Direct Links' },
	{ icon: faTruckFast, text: 'Fast Dispatch Across India' }
];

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

	// Refs for horizontal product sliders
	const dealsSliderRef = useRef<HTMLDivElement>(null);

	const scrollSlider = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
		if (ref.current) {
			const scrollAmount = direction === 'left' ? -326 : 326;
			ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
		}
	};

	// Auto-slide Deals of the Day carousel every 4 seconds (pauses when user hovers!)
	const [isHoveringDeals, setIsHoveringDeals] = useState(false);
	useEffect(() => {
		if (isHoveringDeals) return;
		const autoScrollTimer = setInterval(() => {
			if (dealsSliderRef.current) {
				const { scrollLeft, scrollWidth, clientWidth } = dealsSliderRef.current;
				if (scrollLeft + clientWidth >= scrollWidth - 10) {
					dealsSliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
				} else {
					dealsSliderRef.current.scrollBy({ left: 326, behavior: 'smooth' });
				}
			}
		}, 4000);
		return () => clearInterval(autoScrollTimer);
	}, [isHoveringDeals]);

	// Filter dynamic products for Lightning Deals & Deals of the Day based on Admin Checkboxes
	const lightningProductsList = useMemo(() => {
		const tagged = products.filter(p => p.isLightningDeal);
		if (tagged.length >= 2) return tagged.slice(0, 2);
		if (tagged.length === 1) {
			const fallback = products.filter(p => p._id !== tagged[0]._id && p.slug !== tagged[0].slug);
			return [tagged[0], ...fallback.slice(0, 1)];
		}
		return products.slice(0, 2);
	}, [products]);

	const dealsOfTheDayList = useMemo(() => {
		const tagged = products.filter(p => p.isDealOfTheDay);
		if (tagged.length > 0) return tagged;
		return products;
	}, [products]);

	// Hero Banner Left Slider state
	const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

	// Auto-advance hero slides every 3.8 seconds
	useEffect(() => {
		const slideTimer = setInterval(() => {
			setCurrentHeroSlide(prev => (prev + 1) % HERO_SLIDES.length);
		}, 3800);
		return () => clearInterval(slideTimer);
	}, []);

	// Auto-switching Trust Perks state
	const [trustIndex, setTrustIndex] = useState(0);
	useEffect(() => {
		const trustTimer = setInterval(() => {
			setTrustIndex(prev => (prev + 1) % TRUST_PERKS.length);
		}, 3000);
		return () => clearInterval(trustTimer);
	}, []);

	// Auth Modal & User Menu State
	const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
	const [authModalType, setAuthModalType] = useState<'login' | 'register'>('login');
	const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

	// Cart State with localStorage & Backend persistence
	const [cartItems, setCartItems] = useState<CartItem[]>(() => {
		try {
			const saved = localStorage.getItem('typegear_cart_items');
			if (saved) {
				const parsed = JSON.parse(saved);
				return Array.isArray(parsed) ? parsed.map((item: any) => ({
					...item,
					quantity: Number(item.quantity) || 1
				})) : [];
			}
			return [];
		} catch {
			return [];
		}
	});
	const [isCartModalOpen, setIsCartModalOpen] = useState(false);
	const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
	const [isUserOrdersModalOpen, setIsUserOrdersModalOpen] = useState(false);
	const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
	const [showProfileModal, setShowProfileModal] = useState(false);
	const [userOrders, setUserOrders] = useState<any[]>([]);
	const [ordersLoading, setOrdersLoading] = useState(false);
	const [toastMessage, setToastMessage] = useState<string | null>(null);

	// Fetch user orders when drawer opens
	useEffect(() => {
		const fetchUserOrders = async () => {
			if (isUserOrdersModalOpen && isAuthenticated) {
				setOrdersLoading(true);
				try {
					const token = getAccessToken() || localStorage.getItem('accessToken') || '';
					const resp = await orderAPI.getMyOrders(token);
					if (resp.success && resp.orders) {
						setUserOrders(resp.orders);
					}
				} catch (err) {
					console.error('Failed to load user orders:', err);
				} finally {
					setOrdersLoading(false);
				}
			}
		};
		fetchUserOrders();
	}, [isUserOrdersModalOpen, isAuthenticated]);

	// Promo Coupon Code States
	const [couponInput, setCouponInput] = useState('');
	const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number } | null>(null);
	const [couponError, setCouponError] = useState<string | null>(null);

	// Save cart to localStorage whenever it changes
	useEffect(() => {
		try {
			localStorage.setItem('typegear_cart_items', JSON.stringify(cartItems));
		} catch (err) {
			console.error('Failed to save cart to localStorage:', err);
		}
	}, [cartItems]);

	// Backend Cart Sync Helper
	const syncCartWithBackend = async (items: CartItem[]) => {
		const token = getAccessToken();
		if (isAuthenticated && token) {
			try {
				await cartAPI.syncCart(
					items.map(i => ({
						product: i.product,
						productId: i.product._id || (i.product as any).id || i.product.slug,
						quantity: i.quantity
					})),
					token
				);
			} catch (err) {
				console.error('Failed to sync cart with backend:', err);
			}
		}
	};

	// On Auth Login State Change: Load user's saved cart from MongoDB
	useEffect(() => {
		const loadBackendCart = async () => {
			const token = getAccessToken() || localStorage.getItem('accessToken');
			if (token) {
				try {
					const resp = await cartAPI.getCart(token);
					const dbCartItems = resp.cart && resp.cart.items ? resp.cart.items : [];
					const dbCart: CartItem[] = dbCartItems.map((it: any) => ({
						product: typeof it.product === 'object' ? { ...it.product, id: it.product._id || it.product.id } : it.product,
						quantity: Number(it.quantity) || 1
					})).filter((it: any) => {
						if (!it.product || typeof it.product !== 'object') return false;
						const isAff = it.product.productType === 'affiliate' || Boolean(it.product.affiliateUrl && it.product.productType !== 'self');
						return !isAff;
					});

					const justLoggedIn = !prevAuthRef.current && isAuthenticated;

					if (justLoggedIn) {
						// Only merge guest items with database items during the login transition
						setCartItems(prev => {
							if (prev.length === 0) return dbCart;
							if (dbCart.length === 0) {
								syncCartWithBackend(prev);
								return prev;
							}
							
							const mergedMap = new Map<string, CartItem>();
							dbCart.forEach(item => {
								const k = (item.product as any)._id || (item.product as any).slug || (item.product as any).id;
								if (k) mergedMap.set(String(k), item);
							});
							prev.forEach(item => {
								const k = (item.product as any)._id || (item.product as any).slug || (item.product as any).id;
								if (k) {
									if (mergedMap.has(String(k))) {
										mergedMap.get(String(k))!.quantity = Number(mergedMap.get(String(k))!.quantity || 0) + Number(item.quantity || 0);
									} else {
										mergedMap.set(String(k), item);
									}
								}
							});
							const finalMerged = Array.from(mergedMap.values());
							syncCartWithBackend(finalMerged);
							return finalMerged;
						});
					} else {
						// If already logged in, trust the database cart as the single source of truth
						setCartItems(dbCart);
					}
				} catch (err) {
					console.error('Backend cart fetch error:', err);
				}
			}
		};
		const isAdmin = user?.role === 'super_admin' || user?.role === 'sub_admin';
		if ((isAuthenticated || user) && !isAdmin) {
			loadBackendCart();
		}
	}, [isAuthenticated, user]);

	// Track auth state transition for explicit logout reset
	const prevAuthRef = useRef(isAuthenticated);
	useEffect(() => {
		if (prevAuthRef.current && !isAuthenticated) {
			setCartItems([]);
			localStorage.removeItem('typegear_cart_items');
		}
		prevAuthRef.current = isAuthenticated;
	}, [isAuthenticated]);

	const totalCartCount = useMemo(() => {
		return cartItems.reduce((acc, item) => acc + Number(item.quantity || 0), 0);
	}, [cartItems]);

	const subtotalPrice = useMemo(() => {
		return cartItems.reduce((acc, item) => acc + (item.product.discountedPrice * Number(item.quantity || 0)), 0);
	}, [cartItems]);

	const discountAmount = useMemo(() => {
		if (!appliedCoupon) return 0;
		const code = appliedCoupon.code.toUpperCase();
		
		// If it is a global coupon, calculate flat percentage of subtotal
		if (['TYPING10', 'TYPEGEAR10', 'DEST20', 'SSC20'].includes(code)) {
			return Math.round((subtotalPrice * appliedCoupon.discountPercent) / 100);
		}
		
		// Otherwise, calculate discount only on the product(s) that match the couponCode
		let specificDiscount = 0;
		cartItems.forEach(item => {
			if (item.product.couponCode && item.product.couponCode.toUpperCase() === code) {
				const discountVal = item.product.couponDiscount || 0;
				if (item.product.couponType === 'percentage') {
					specificDiscount += Math.round((item.product.discountedPrice * item.quantity * discountVal) / 100);
				} else {
					specificDiscount += (discountVal * item.quantity);
				}
			}
		});
		return specificDiscount;
	}, [subtotalPrice, appliedCoupon, cartItems]);

	const finalTotalPrice = useMemo(() => {
		return Math.max(0, subtotalPrice - discountAmount);
	}, [subtotalPrice, discountAmount]);

	const handleApplyCoupon = () => {
		const code = couponInput.trim().toUpperCase();
		if (!code) return;

		// 1. Check global coupons
		if (code === 'TYPING10' || code === 'TYPEGEAR10') {
			setAppliedCoupon({ code, discountPercent: 10 });
			setCouponError(null);
			setToastMessage(`🎉 Coupon "${code}" Applied! 10% Discount Saved.`);
			setTimeout(() => setToastMessage(null), 3000);
			return;
		}
		if (code === 'DEST20' || code === 'SSC20') {
			setAppliedCoupon({ code, discountPercent: 20 });
			setCouponError(null);
			setToastMessage(`🎉 Coupon "${code}" Applied! 20% Discount Saved.`);
			setTimeout(() => setToastMessage(null), 3000);
			return;
		}

		// 2. Check product-specific coupons inside cartItems
		const matchingItem = cartItems.find(item => item.product.couponCode && item.product.couponCode.toUpperCase() === code);
		if (matchingItem) {
			const product = matchingItem.product;
			const discountVal = product.couponDiscount || 0;
			const percent = product.couponType === 'percentage' 
				? discountVal 
				: Math.round((discountVal / product.discountedPrice) * 100);
			
			setAppliedCoupon({ code, discountPercent: percent });
			setCouponError(null);
			setToastMessage(`🎉 Coupon "${code}" Applied! Discount on "${product.title.slice(0, 20)}...".`);
			setTimeout(() => setToastMessage(null), 3000);
			return;
		}

		setCouponError('Invalid coupon. Try "TYPING10" or "DEST20"!');
	};

	// Handle Pay Now for unpaid online orders
	const handlePayNow = async (order: any) => {
		try {
			if (!window.hasOwnProperty('Razorpay')) {
				await new Promise<void>((resolve) => {
					const script = document.createElement('script');
					script.src = 'https://checkout.razorpay.com/v1/checkout.js';
					script.onload = () => resolve();
					document.body.appendChild(script);
				});
			}

			const rzpResp = await orderAPI.createRazorpayOrder({
				amount: order.totalAmount,
				orderId: order.orderId
			});

			if (rzpResp.success && rzpResp.razorpayOrderId) {
				const options = {
					key: rzpResp.keyId,
					amount: rzpResp.amountInPaise,
					currency: rzpResp.currency || 'INR',
					name: 'TypingHub.in',
					description: `TypeGear Order #${order.orderId}`,
					image: '/images/Main_LOGO.webp',
					order_id: rzpResp.razorpayOrderId,
					prefill: {
						name: order.shippingAddress?.fullName || '',
						email: order.shippingAddress?.email || '',
						contact: order.shippingAddress?.mobile || ''
					},
					theme: {
						color: '#2563eb'
					},
					handler: async function (response: any) {
						try {
							const verifyResp = await orderAPI.verifyRazorpayPayment({
								orderId: order.orderId,
								razorpayPaymentId: response.razorpay_payment_id,
								razorpayOrderId: response.razorpay_order_id,
								razorpaySignature: response.razorpay_signature
							});

							if (verifyResp.success && verifyResp.order) {
								setUserOrders(prev => prev.map(o => o.orderId === order.orderId ? verifyResp.order : o));
								setToastMessage(`🎉 Payment verified for Order ${order.orderId}!`);
								setTimeout(() => setToastMessage(null), 4000);
							}
						} catch (err: any) {
							alert('Payment verification failed.');
						}
					}
				};

				const rzp1 = new (window as any).Razorpay(options);
				rzp1.open();
			}
		} catch (err: any) {
			alert('Failed to launch Razorpay payment. Please try again.');
		}
	};

	const handleAddToCart = (product: Product) => {
		const isAffiliate = product.productType === 'affiliate' || Boolean(product.affiliateUrl && product.productType !== 'self');
		if (isAffiliate) {
			const targetBuyUrl = product.buyUrl || product.affiliateUrl || '#';
			if (targetBuyUrl !== '#') {
				try {
					const url = new URL(targetBuyUrl);
					url.searchParams.set('utm_source', 'typegear');
					url.searchParams.set('utm_medium', 'store');
					url.searchParams.set('utm_campaign', 'products');
					url.searchParams.set('utm_content', product.slug || 'deal');
					window.open(url.toString(), '_blank', 'noopener,noreferrer');
				} catch {
					window.open(targetBuyUrl, '_blank', 'noopener,noreferrer');
				}
			}
			return;
		}

		setCartItems(prev => {
			const existingIndex = prev.findIndex(item => (item.product._id || item.product.slug) === (product._id || product.slug));
			let updated: CartItem[];
			if (existingIndex > -1) {
				updated = [...prev];
				updated[existingIndex].quantity = Number(updated[existingIndex].quantity || 0) + 1;
			} else {
				updated = [...prev, { product, quantity: 1 }];
			}
			syncCartWithBackend(updated);
			return updated;
		});

		setToastMessage(`🛒 Added "${product.title.slice(0, 30)}..." to Cart!`);
		setTimeout(() => setToastMessage(null), 3000);
	};

	const handleUpdateQuantity = (productId: string, delta: number) => {
		setCartItems(prev => {
			const updated = prev.map(item => {
				if ((item.product._id || item.product.slug) === productId) {
					const newQty = Number(item.quantity || 0) + delta;
					return newQty > 0 ? { ...item, quantity: newQty } : null;
				}
				return item;
			}).filter(Boolean) as CartItem[];
			syncCartWithBackend(updated);
			return updated;
		});
	};

	const handleRemoveFromCart = (productId: string) => {
		setCartItems(prev => {
			const updated = prev.filter(item => (item.product._id || item.product.slug) !== productId);
			syncCartWithBackend(updated);
			return updated;
		});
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
		<>
			<div id="typegear-store-page">
			<Helmet>
				<title>TypeGear Store — Performance Keyboards, Wrist Rests &amp; Accessories | TypingHub</title>
				<meta name="description" content="TypeGear Store by TypingHub: Shop curated mechanical keyboards, ergonomic wrist rests, desk pads, and official government exam typing books." />
				<meta name="keywords" content="typegear, typing tools, keyboard, mechanical keyboard, ergonomic wrist rest, typing practice, Amazon, Flipkart, Meesho, typing speed, typing test, government exam typing" />
				<link rel="canonical" href="https://typinghub.in/typegear" />
			</Helmet>

			{/* Amazon-Style E-Commerce Store Header & Hero Navigation */}
			<div className="amazon-store-header-wrap">
				{/* Top Main Navigation Bar */}
				<div className="amazon-top-bar">
					<div className="amazon-top-bar-inner">
						{/* Left: Location Widget */}
						<div className="amazon-location-box" title="Delivering across India">
							<FontAwesomeIcon icon={faMapMarkerAlt} className="amazon-location-icon" />
							<div className="amazon-location-text">
								<span className="amazon-subtext">Delivering across India</span>
								<strong className="amazon-maintext">Fast Dispatch &amp; Free Delivery</strong>
							</div>
						</div>

						{/* Center: Integrated Merged Search Bar with Category Dropdown */}
						<div className="amazon-search-container">
							<select
								className="amazon-category-dropdown"
								value={selectedCategory}
								onChange={(e) => setSelectedCategory(e.target.value)}
								aria-label="Select product category"
							>
								<option value="all">All Products</option>
								<option value="keyboard">Keyboards</option>
								<option value="mouse">Mouse &amp; Pads</option>
								<option value="wrist-rest">Wrist Rests</option>
								<option value="lighting">Lighting</option>
								<option value="furniture">Furniture</option>
								<option value="audio">Audio</option>
								<option value="books">Books &amp; Guides</option>
								<option value="accessories">Accessories</option>
							</select>

							<input
								type="text"
								placeholder="Search TypeGear Store — Keyboards, Wrist Rests, Mouse, Books..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="amazon-search-input"
							/>

							{isSearching && (
								<div className="amazon-search-processing">
									<div className="search-spinner"></div>
								</div>
							)}

							{searchTerm && (
								<button className="amazon-clear-search" onClick={() => setSearchTerm('')}>×</button>
							)}

							<button className="amazon-search-submit-btn" title="Search TypeGear">
								<FontAwesomeIcon icon={faSearch} />
							</button>
						</div>

						{/* Right: Account & Cart Buttons (Horizontally in one line) */}
						<div className="amazon-right-actions">
							{/* Account & Orders Menu */}
							{isAuthenticated && user ? (
								<div className="typegear-account-dropdown-wrap">
									<button
										className="amazon-action-btn account-btn"
										onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
										title="My Account Options & Orders"
									>
										<span className="amazon-subtext">Hello, {user.name?.split(' ')[0] || 'User'}</span>
										<strong className="amazon-maintext">
											My Account <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10, marginLeft: 4 }} />
										</strong>
									</button>

									{isAccountDropdownOpen && (
										<div className="typegear-account-dropdown" onClick={e => e.stopPropagation()}>
											<div className="dropdown-user-header">
												<strong>{user.name || 'User Candidate'}</strong>
												<span>{user.email || user.mobile}</span>
											</div>
											<div className="dropdown-divider" />

											<button className="dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); setShowProfileModal(true); }}>
												<FontAwesomeIcon icon={faUser} /> My Profile
											</button>

											<button className="dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); setIsUserOrdersModalOpen(true); }}>
												<FontAwesomeIcon icon={faBox} /> My Orders
											</button>

											<div className="dropdown-divider" />

											<button className="dropdown-item logout-item" onClick={() => {
												setIsAccountDropdownOpen(false);
												logout();
												setCartItems([]);
												localStorage.removeItem('typegear_cart_items');
											}}>
												<FontAwesomeIcon icon={faSignOutAlt} /> Logout
											</button>
										</div>
									)}
								</div>
							) : (
								<button
									className="amazon-action-btn account-btn"
									onClick={() => { setAuthModalType('login'); setIsAuthModalOpen(true); }}
									title="Click to Sign In / Register"
								>
									<span className="amazon-subtext">Hello, sign in</span>
									<strong className="amazon-maintext">Account &amp; Orders</strong>
								</button>
							)}

							{/* Cart Button */}
							<button
								className="amazon-action-btn cart-btn"
								onClick={() => setIsCartModalOpen(true)}
								title={`View Shopping Cart (${totalCartCount} item${totalCartCount !== 1 ? 's' : ''})`}
							>
								<div className="amazon-cart-icon-graphic">
									<FontAwesomeIcon icon={faShoppingCart} />
									<span className="amazon-cart-count-badge">{totalCartCount}</span>
								</div>
								<strong className="amazon-maintext cart-label">Cart</strong>
							</button>
						</div>
					</div>
				</div>

				{/* Subbar: Horizontal Categories Bar */}
				<div className="amazon-subbar-nav">
					<div className="amazon-subbar-inner">
						<div className="amazon-category-pill-list">
							{categories.map(category => (
								<button
									key={category.id}
									className={`amazon-subbar-pill ${selectedCategory === category.id ? 'active' : ''}`}
									onClick={() => setSelectedCategory(category.id)}
								>
									<FontAwesomeIcon icon={category.icon} className="subbar-icon" />
									<span>{category.name}</span>
								</button>
							))}
						</div>

						<div className="amazon-subbar-trust-tag">
							<FontAwesomeIcon icon={TRUST_PERKS[trustIndex].icon} className="trust-tag-icon" />
							<span className="trust-tag-text">{TRUST_PERKS[trustIndex].text}</span>
						</div>
					</div>
				</div>

			</div>

			{/* Products Grid */}
			<div className="products-container">
				{error && (
					<div className="error-message">
						<p>{error}</p>
					</div>
				)}

				{/* Amazon & Flipkart Style Deal Showcase & Horizontal Product Carousel */}
				{!loading && !searchTerm && selectedCategory === 'all' && products.length > 0 && (
					<div className="amazon-carousel-section">
						{/* 2-Column Lightning Deals Showcase Grid */}
						<div className="lightning-deals-grid-container">
							{lightningProductsList.map((item, idx) => {
								const targetUrl = `/typegear/product/${item.slug || item._id}`;
								return (
									<div key={item.slug || item._id || idx} className="lightning-deal-card">
										<div className="lightning-card-top-header">
											<span className="hero-deal-badge">🔥 LIGHTNING DEAL — TODAY ONLY</span>
											<span className="lightning-stock-tag">Limited Stock Left</span>
										</div>
										<div className="lightning-card-body">
											<div
												className="lightning-img-container"
												onClick={() => navigate(targetUrl)}
												style={{ cursor: 'pointer' }}
												title="Click to view product details"
											>
												<img src={item.images?.[0] || 'https://images.unsplash.com/photo-1587829741301-dc798b83add3'} alt={item.title} />
											</div>
											<div className="lightning-details">
												<span className="hero-deal-category">{(item.category || 'gear').toUpperCase()} • EXAM VERIFIED</span>
												<h3
													className="lightning-title"
													onClick={() => navigate(targetUrl)}
													style={{ cursor: 'pointer' }}
													title="Click to view product details"
												>
													{item.title}
												</h3>
												<div className="hero-deal-pricing">
													<span className="hero-deal-discount-badge">
														-{Math.round(((item.originalPrice - item.discountedPrice) / item.originalPrice) * 100)}%
													</span>
													<span className="hero-deal-price">₹{item.discountedPrice.toLocaleString()}</span>
													<span className="hero-deal-mrp">M.R.P.: ₹{item.originalPrice.toLocaleString()}</span>
												</div>
												<p className="lightning-desc">{item.description}</p>
												<div className="lightning-action-buttons">
													<button className="lightning-details-btn" onClick={() => navigate(targetUrl)}>
														View Details ➔
													</button>
													{item.productType === 'affiliate' || Boolean(item.affiliateUrl && item.productType !== 'self') ? (
														<button 
															className="hero-deal-buy-btn affiliate-cta" 
															onClick={() => {
																const targetBuyUrl = item.buyUrl || item.affiliateUrl || '#';
																if (targetBuyUrl !== '#') {
																	try {
																		const url = new URL(targetBuyUrl);
																		url.searchParams.set('utm_source', 'typegear');
																		url.searchParams.set('utm_medium', 'store');
																		url.searchParams.set('utm_campaign', 'products');
																		url.searchParams.set('utm_content', item.slug || 'deal');
																		window.open(url.toString(), '_blank', 'noopener,noreferrer');
																	} catch {
																		window.open(targetBuyUrl, '_blank', 'noopener,noreferrer');
																	}
																}
															}}
														>
															<span>Buy on {item.vendor === 'flipkart' ? 'Flipkart' : (item.vendor === 'meesho' ? 'Meesho' : 'Amazon')}</span>
															<FontAwesomeIcon icon={faExternalLinkAlt} style={{ marginLeft: '6px' }} />
														</button>
													) : (
														<button className="hero-deal-buy-btn" onClick={() => handleAddToCart(item)}>
															<FontAwesomeIcon icon={faShoppingCart} /> Add to Cart
														</button>
													)}
												</div>
											</div>
										</div>
									</div>
								);
							})}
						</div>

						{/* Idea 1: Horizontal Scrollable Product Carousel */}
						<div className="horizontal-slider-block">
							<div className="horizontal-slider-header">
								<div className="slider-header-title">
									<h2>⚡ Deals of the Day</h2>
									<span className="slider-subtitle">Top rated government exam typing gear at best prices</span>
								</div>
								<div className="slider-nav-buttons">
									<button className="slider-arrow-btn" onClick={() => scrollSlider(dealsSliderRef, 'left')} title="Scroll Left">
										<FontAwesomeIcon icon={faChevronLeft} />
									</button>
									<button className="slider-arrow-btn" onClick={() => scrollSlider(dealsSliderRef, 'right')} title="Scroll Right">
										<FontAwesomeIcon icon={faChevronRight} />
									</button>
								</div>
							</div>
							<div
								className="horizontal-products-row"
								ref={dealsSliderRef}
								onMouseEnter={() => setIsHoveringDeals(true)}
								onMouseLeave={() => setIsHoveringDeals(false)}
							>
								{dealsOfTheDayList.map(product => (
									<div key={product.slug || product._id} className="slider-card-item">
										<ProductCard product={product} onAddToCart={handleAddToCart} />
									</div>
								))}
							</div>
						</div>
					</div>
				)}

				<div className="main-products-block" style={{ marginTop: (!loading && !searchTerm && selectedCategory === 'all' && products.length > 0) ? '24px' : '0' }}>
					<div className="horizontal-slider-header">
						<div className="slider-header-title">
							<h2>🛍️ Explore All Products</h2>
							<span className="slider-subtitle">Browse curated keyboards, wrist rests, and study accessories</span>
						</div>
					</div>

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

			{/* Premium TypeGear Side Drawer Shopping Cart */}
			{isCartModalOpen && (
				<div className="cart-modal-overlay" onClick={() => setIsCartModalOpen(false)}>
					<div className="cart-modal-container" onClick={e => e.stopPropagation()}>
						<div className="cart-modal-header">
							<div className="cart-header-title">
								<FontAwesomeIcon icon={faShoppingCart} className="cart-title-icon" />
								<h3>TypeGear Cart</h3>
							</div>
							<div className="cart-header-actions">
								<span className="cart-count-badge">{totalCartCount} Item{totalCartCount !== 1 ? 's' : ''}</span>
								<button
									onClick={() => setIsCartModalOpen(false)}
									className="cart-close-btn"
									title="Close Cart"
								>
									<FontAwesomeIcon icon={faTimes} />
								</button>
							</div>
						</div>

						<div className="cart-modal-body">
							{cartItems.length === 0 ? (
								<div className="empty-cart-view">
									<div className="empty-icon-circle">
										<FontAwesomeIcon icon={faShoppingCart} className="empty-cart-icon" />
									</div>
									<h4 className="empty-title">Your Cart is Currently Empty</h4>
									<p className="empty-sub">
										Looking for DEST &amp; CGL typing keyboards, wrist rests, or desk mats? Explore our official store items!
									</p>

									<div className="empty-cart-perks">
										<div className="empty-perk-item">⚡ Express 3-Day Dispatch Across India</div>
										<div className="empty-perk-item">🛡️ 100% Genuine TypeGear Guarantee</div>
									</div>

									<button className="empty-browse-btn" onClick={() => setIsCartModalOpen(false)}>
										<FontAwesomeIcon icon={faBoxOpen} style={{ marginRight: 8 }} />
										Browse TypeGear Products
									</button>
								</div>
							) : (
								<div className="cart-items-list">
									{cartItems.map((item) => (
										<div key={item.product._id || item.product.slug} className="cart-item-row">
											<div className="cart-img-wrap">
												<img
													src={item.product.images[0] || '/images/Main_LOGO.webp'}
													alt={item.product.title}
													className="cart-item-img"
													onError={(e) => { e.currentTarget.src = '/images/Main_LOGO.webp'; }}
												/>
											</div>
											<div className="cart-item-details">
												<h4 className="cart-item-title">{item.product.title}</h4>
												{item.product.couponCode && (
													<div className="cart-item-coupon-hint" style={{ fontSize: '11px', color: '#ea580c', fontWeight: 600, marginTop: '2px', fontFamily: "'Roboto Serif', serif" }}>
														🏷️ Coupon: use code <strong>{item.product.couponCode}</strong>
													</div>
												)}
												<div className="cart-item-price-row">
													<span className="cart-price">₹{(item.product.discountedPrice * item.quantity).toLocaleString('en-IN')}</span>
													{item.product.originalPrice > item.product.discountedPrice && (
														<span className="cart-mrp">₹{(item.product.originalPrice * item.quantity).toLocaleString('en-IN')}</span>
													)}
												</div>
												<button
													className="cart-view-product-btn"
													onClick={() => {
														setIsCartModalOpen(false);
														navigate(`/typegear/product/${item.product.slug || item.product._id || item.product.id}`);
													}}
													title="View full details of this item"
												>
													View Product ➔
												</button>
											</div>
											<div className="cart-item-actions">
												<div className="quantity-stepper">
													<button onClick={() => handleUpdateQuantity(item.product._id || item.product.slug, -1)} title="Decrease">
														<FontAwesomeIcon icon={faMinus} />
													</button>
													<span>{item.quantity}</span>
													<button onClick={() => handleUpdateQuantity(item.product._id || item.product.slug, 1)} title="Increase">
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

								{/* Promo Coupon Code Section */}
								<div className="cart-coupon-box">
									<div className="cart-coupon-input-wrap">
										<input
											type="text"
											placeholder="Promo code (e.g. TYPING10, DEST20)"
											value={couponInput}
											onChange={(e) => setCouponInput(e.target.value)}
										/>
										<button type="button" onClick={handleApplyCoupon}>Apply</button>
									</div>
									{couponError && <span className="coupon-err">{couponError}</span>}
									{appliedCoupon && (
										<span className="coupon-success">
											✅ Coupon <strong>{appliedCoupon.code}</strong> Applied (-{appliedCoupon.discountPercent}%)
										</span>
									)}
								</div>

								{/* Order Price Breakdown */}
								<div className="cart-summary-box">
									<div className="cart-subtotal-row">
										<span>Items Subtotal</span>
										<span className="subtotal-val">₹{subtotalPrice.toLocaleString('en-IN')}</span>
									</div>
									{appliedCoupon && (
										<div className="cart-discount-row">
											<span>Coupon Discount ({appliedCoupon.code})</span>
											<span className="discount-val">-₹{discountAmount.toLocaleString('en-IN')}</span>
										</div>
									)}
									<div className="cart-delivery-row">
										<span>Express Shipping</span>
										<span className="free-shipping-tag">FREE</span>
									</div>
									<div className="cart-tax-row">
										<span>Estimated GST / Taxes</span>
										<span className="tax-val">Included</span>
									</div>
									<div className="cart-total-row">
										<span>Total Amount Payable:</span>
										<span className="total-amount">₹{finalTotalPrice.toLocaleString('en-IN')}</span>
									</div>
								</div>

								{/* Trust Badges */}
								<div className="cart-trust-badges">
									<span>🔒 256-Bit SSL</span>
									<span>🚚 3-Day Express</span>
									<span>🔄 7-Day Returns</span>
								</div>

								<button
									className="checkout-btn"
									onClick={() => {
										setIsCartModalOpen(false);
										setIsCheckoutModalOpen(true);
									}}
								>
									<span>Proceed to Express Checkout</span>
								</button>
							</div>
						)}
					</div>
				</div>
			)}

			{/* Express Order Checkout Modal */}
			<ExpressCheckoutModal
				isOpen={isCheckoutModalOpen}
				onClose={() => setIsCheckoutModalOpen(false)}
				cartItems={cartItems}
				subtotal={subtotalPrice}
				discount={discountAmount}
				couponCode={appliedCoupon?.code || ''}
				onOrderSuccess={(orderData) => {
					setCartItems([]);
					localStorage.removeItem('typegear_cart_items');
					const orderId = typeof orderData === 'object' ? orderData.orderId : orderData;
					setToastMessage(`🎉 Order ${orderId} placed successfully!`);
					if (typeof orderData === 'object' && orderData) {
						setUserOrders(prev => [orderData, ...prev.filter(o => o.orderId !== orderData.orderId)]);
					}
					setTimeout(() => setToastMessage(null), 5000);
					setIsUserOrdersModalOpen(true);
				}}
			/>

			{/* User Orders Side Drawer / Modal */}
			{isUserOrdersModalOpen && (
				<div className="cart-modal-overlay" onClick={() => setIsUserOrdersModalOpen(false)}>
					<div className="cart-modal-container" onClick={e => e.stopPropagation()} style={{ width: 540, maxWidth: '90vw', fontFamily: "'Roboto Serif', serif !important" }}>

						{/* Header: Icon + Heading + Close Button in ONE Horizontal Line */}
						<div className="cart-modal-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
							<div className="cart-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
								<FontAwesomeIcon icon={faBox} style={{ color: '#2563eb', fontSize: 18 }} />
								<h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a', fontFamily: "'Roboto Serif', serif !important" }}>
									My Orders ({userOrders.length})
								</h3>
							</div>
							<button
								onClick={() => setIsUserOrdersModalOpen(false)}
								style={{
									display: 'inline-flex',
									alignItems: 'center',
									background: '#ffffff',
									border: '1px solid #cbd5e1',
									borderRadius: 6,
									padding: '6px 14px',
									fontSize: 12.5,
									fontWeight: 800,
									cursor: 'pointer',
									color: '#334155',
									fontFamily: "'Roboto Serif', serif !important"
								}}
							>
								Close
							</button>
						</div>

						<div className="cart-modal-body" style={{ padding: 18, maxHeight: '80vh', overflowY: 'auto', fontFamily: "'Roboto Serif', serif !important" }}>
							{ordersLoading ? (
								<div style={{ textAlign: 'center', padding: 30, color: '#64748b', fontSize: 13, fontFamily: "'Roboto Serif', serif !important" }}>
									Loading your orders...
								</div>
							) : userOrders.length === 0 ? (
								<div style={{ textAlign: 'center', padding: 30, color: '#64748b', fontFamily: "'Roboto Serif', serif !important" }}>
									<FontAwesomeIcon icon={faBox} style={{ fontSize: 36, color: '#cbd5e1', marginBottom: 10 }} />
									<p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>You haven't placed any TypeGear orders yet.</p>
								</div>
							) : (
								<div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
									{userOrders.map(order => (
										<div key={order.orderId} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 2px 8px rgba(15,23,42,0.04)', fontFamily: "'Roboto Serif', serif !important" }}>

											{/* Top Row: Order ID + RED Status Tag */}
											<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: 8 }}>
												<div>
													<strong style={{ color: '#2563eb', fontFamily: 'monospace', fontSize: 14 }}>{order.orderId}</strong>
													<span style={{ fontSize: 11.5, color: '#64748b', marginLeft: 8 }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
												</div>

												{/* Prominent Red Tag for High Attention */}
												<span style={{
													padding: '3px 10px',
													borderRadius: 999,
													fontSize: 11.5,
													fontWeight: 800,
													background: '#fef2f2',
													color: '#dc2626',
													border: '1.5px solid #f87171',
													boxShadow: '0 1px 4px rgba(220, 38, 38, 0.15)',
													display: 'inline-flex',
													alignItems: 'center',
													gap: 4,
													fontFamily: "'Roboto Serif', serif !important"
												}}>
													● {order.orderStatus}
												</span>
											</div>

											{/* Items List */}
											<div style={{ fontSize: 12.5, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4, fontFamily: "'Roboto Serif', serif !important" }}>
												<strong style={{ fontSize: 12.5, color: '#0f172a' }}>Order Items:</strong>
												{order.items.map((it: any, i: number) => (
													<div key={i} style={{ display: 'flex', justifyContent: 'space-between', color: '#475569', fontSize: 12.5 }}>
														<span>• {it.product?.title || 'TypeGear Item'} (x{it.quantity})</span>
														<strong>₹{(it.price * it.quantity).toLocaleString('en-IN')}</strong>
													</div>
												))}
											</div>

											{/* Delivery Address */}
											<div style={{ fontSize: 12, color: '#64748b', marginTop: 2, fontFamily: "'Roboto Serif', serif !important" }}>
												<strong>Deliver To:</strong> {order.shippingAddress?.fullName}, {order.shippingAddress?.city} ({order.shippingAddress?.pincode})
											</div>

											{/* Courier & Tracking Box */}
											{order.courierPartner && (
												<div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 8, borderRadius: 8, fontSize: 12, color: '#15803d', fontFamily: "'Roboto Serif', serif !important" }}>
													<FontAwesomeIcon icon={faTruckFast} style={{ marginRight: 6 }} />
													Courier: <strong>{order.courierPartner}</strong> {order.trackingNumber ? `(AWB: ${order.trackingNumber})` : ''}
													{order.trackingUrl && (
														<a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', color: '#2563eb', fontWeight: 800, marginTop: 4, textDecoration: 'underline' }}>
															Track Package Live ↗
														</a>
													)}
												</div>
											)}

											{/* Footer Total & Pay Now Button */}
											<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #cbd5e1', paddingTop: 8, marginTop: 2, fontSize: 13, fontFamily: "'Roboto Serif', serif !important" }}>
												<div>
													<span style={{ color: '#64748b', fontSize: 12 }}>Payment Status: </span>
													<strong style={{ color: order.paymentStatus === 'Paid' ? '#15803d' : '#d97706', fontSize: 12 }}>
														{order.paymentMethod} ({order.paymentStatus})
													</strong>
												</div>
												<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
													<strong style={{ color: '#0f172a', fontSize: 15, fontWeight: 800 }}>₹{order.totalAmount.toLocaleString('en-IN')}</strong>
													{order.paymentMethod === 'ONLINE' && order.paymentStatus === 'Pending' && order.orderStatus !== 'Cancelled' && (
														<button
															onClick={() => handlePayNow(order)}
															className="pay-now-rzp-btn"
														>
															<FontAwesomeIcon icon={faCreditCard} />
															<span>Pay Now (Razorpay)</span>
														</button>
													)}
												</div>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					</div>
				</div>
			)}

			{/* User Profile Modal */}
			{showProfileModal && user && (
				<div className="cart-modal-overlay" onClick={() => setShowProfileModal(false)}>
					<div className="cart-modal-container" onClick={e => e.stopPropagation()} style={{ width: 480, maxWidth: '90vw', fontFamily: "'Roboto Serif', serif !important" }}>

						{/* Header: Icon + Heading + Close Text Button in ONE Horizontal Line */}
						<div className="cart-modal-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
							<div className="cart-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
								<FontAwesomeIcon icon={faUser} style={{ color: '#2563eb', fontSize: 17 }} />
								<h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a', fontFamily: "'Roboto Serif', serif !important" }}>
									My Profile Details
								</h3>
							</div>
							<button
								onClick={() => setShowProfileModal(false)}
								style={{
									display: 'inline-flex',
									alignItems: 'center',
									background: '#ffffff',
									border: '1px solid #cbd5e1',
									borderRadius: 6,
									padding: '6px 14px',
									fontSize: 12.5,
									fontWeight: 800,
									cursor: 'pointer',
									color: '#334155',
									fontFamily: "'Roboto Serif', serif !important"
								}}
							>
								Close
							</button>
						</div>

						<div className="cart-modal-body" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, fontFamily: "'Roboto Serif', serif !important" }}>
							<div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, fontFamily: "'Roboto Serif', serif !important" }}>
								<div style={{ fontSize: 13, color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
									<span style={{ color: '#64748b' }}>Full Name:</span>
									<strong style={{ color: '#0f172a', fontWeight: 800 }}>{user.name || 'Student Candidate'}</strong>
								</div>
								<div style={{ fontSize: 13, color: '#334155', display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #e2e8f0', paddingTop: 8 }}>
									<span style={{ color: '#64748b' }}>Email Address:</span>
									<strong style={{ color: '#0f172a', fontWeight: 700 }}>{user.email || 'N/A'}</strong>
								</div>
								<div style={{ fontSize: 13, color: '#334155', display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #e2e8f0', paddingTop: 8 }}>
									<span style={{ color: '#64748b' }}>Mobile Number:</span>
									<strong style={{ color: '#0f172a', fontWeight: 700 }}>{user.mobile || 'N/A'}</strong>
								</div>
								<div style={{ fontSize: 13, color: '#334155', display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #e2e8f0', paddingTop: 8 }}>
									<span style={{ color: '#64748b' }}>Account Role:</span>
									<strong style={{ color: '#2563eb', fontWeight: 800 }}>Verified Student</strong>
								</div>
							</div>

							<button
								className="checkout-primary-btn"
								style={{ width: '100%', justifyContent: 'center', padding: '11px', borderRadius: 8, fontSize: 13.5, fontWeight: 800, fontFamily: "'Roboto Serif', serif !important" }}
								onClick={() => { setShowProfileModal(false); setIsUserOrdersModalOpen(true); }}
							>
								View My Orders &amp; Track Package
							</button>
						</div>
					</div>
				</div>
			)}

		</div>

		{/* Shared Platform User Authentication Modal */}
		<UserAuthModal
			isOpen={isAuthModalOpen}
			onClose={() => setIsAuthModalOpen(false)}
			modalType={authModalType}
			redirectOnSuccess={false}
		/>
	</>
);
};

export default TypeGear;
