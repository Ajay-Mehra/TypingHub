import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
	faSearch, faKeyboard, faLightbulb, faChair,
	faHeadphones, faBook, faLaptop, faShieldAlt,
	faQuestionCircle, faRocket, faShoppingCart, faTrash,
	faPlus, faMinus, faUser, faUserCheck, faSignOutAlt, faTimes,
	faTruckFast, faTag, faMapMarkerAlt, faBox,
	faChevronDown, faChevronRight, faAward, faGraduationCap, faBoxOpen, faCreditCard, faExternalLinkAlt, faClipboardCheck
} from '@fortawesome/free-solid-svg-icons';
import StoreFront from '../components/Store/StoreFront';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import { searchStoreProducts } from '../utils/storeSearch';
import { productImageAt, Product, getAffiliateHref, productAvailability, trackAffiliateClick } from '../types/Product';
import { productAPI, cartAPI, orderAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { getAccessToken } from '../utils/authToken';
import UserAuthModal from '../components/Auth/UserAuthModal';
import ExpressCheckoutModal from '../components/Checkout/ExpressCheckoutModal';
import '../styles/th-system.css';
import './TypeGear.css';
import AdSlot from '../components/common/AdSlot';

interface CartItem {
	product: Product;
	quantity: number;
}

const TRUST_PERKS = [
	{ icon: faKeyboard, text: 'Full-size exam layouts' },
	{ icon: faShieldAlt, text: 'Amazon & Flipkart partner links' },
	{ icon: faTruckFast, text: 'Delivery shown on the seller site' }
];

// Store questions (orders, payment, returns).
const typeGearFaqs = [
	{ topic: 'Shipping', q: 'How long does delivery take?', a: 'For Amazon and Flipkart products, delivery depends on the seller and your pin code, and the listing shows the expected date. For TypeGear stock, the delivery charge is shown at checkout and the courier tracking number appears in My Orders once the order is dispatched.' },
	{ topic: 'Affiliate', q: 'Do I pay anything extra when I buy through TypeGear?', a: 'No. Through a partner link you pay the same price shown on Amazon or Flipkart; TypingHub may earn a small commission from the seller.' },
	{ topic: 'Return', q: 'What is the return policy?', a: "Amazon and Flipkart purchases follow that listing's return or replacement policy. If there is a problem with a TypeGear order, write to support with your order number." },
	{ topic: 'Payment', q: 'Which payment options are available?', a: 'TypeGear stock is paid through Razorpay by UPI, debit or credit card and net banking; Cash on Delivery appears only when it is switched on. Amazon and Flipkart products use their own payment options.' },
	{ topic: 'Warranty', q: 'How do I claim the warranty?', a: 'Every product carries its brand warranty, which you claim with the seller or the brand service centre. Keep the invoice; our support desk can point you to the right place.' }
];

// Buyer's guide: answers to the searches candidates make before buying
// ("best keyboard for SSC CGL typing test", "which keyboard is used in SSC
// typing test", "under 500", mechanical vs membrane, laptop practice). SSC
// names no keyboard model, so the copy says so rather than implying one.
const keyboardGuide = [
	{ topic: 'Exam Day', q: 'Which keyboard is used in the SSC typing test?', a: "SSC does not name a keyboard brand or model. You type on the exam centre's computer with its standard wired, full-size QWERTY keyboard set to the English (US) layout, and you cannot bring your own. Candidates usually describe plain office-style membrane keyboards. In recent SSC skill tests a short mock passage comes first so you can check the keyboard, with a few minutes to report a faulty key or mouse." },
	{ topic: 'Best Pick', q: 'Which is the best keyboard for SSC CGL, CHSL and RRB NTPC typing test practice?', a: 'A wired, full-size membrane keyboard with a number pad, because it is closest to what you will type on in the exam hall. The Dell KB216, Logitech K120, HP K100, HP K120 and Lenovo 110 all fit this description and usually cost about ₹500–₹650. Practise on the same keyboard every day so your speed and accuracy carry over to the test.' },
	{ topic: 'Budget', q: 'Which keyboard is best for typing practice under ₹500?', a: 'Full-size wired keyboards such as the Zebronics ZEB-K20, Ant Value FKBRI01, Portronics Ki-Pad 3 and HP K120 usually sell for about ₹200–₹500 and are fine for daily practice. Spending ₹500–₹650 mostly buys a smoother key feel and a longer warranty. Prices on Amazon and Flipkart change often, so check the listing before you buy.' },
	{ topic: 'Mechanical', q: 'Are mechanical keyboards better for the typing test?', a: 'Not necessarily. Mechanical switches give clear feedback and last longer, and many people enjoy them for home practice, but they do not guarantee a better score. Exam centres normally provide membrane keyboards, so if you practise on a mechanical board, switch to a membrane keyboard for the last few weeks before your test. Tenkeyless mechanical boards also have no number pad.' },
	{ topic: 'Laptop', q: 'Can I practise for the typing test on a laptop keyboard?', a: 'Yes, but laptop keys are flatter with shorter travel, and many laptops have no number pad, so the feel is different from an exam-centre keyboard. An inexpensive full-size USB keyboard plugged into the laptop, with the laptop raised on a stand, gives you exam-style practice and a better sitting posture.' },
	{ topic: 'Laptop', q: 'Which laptop is good for typing practice?', a: 'Typing practice runs on almost any recent laptop. Look for a full-size keyboard with a number pad, at least 8GB of RAM, an SSD and a 15.6-inch screen. If the laptop is mainly for practice and online classes, a budget model with an external keyboard is better value than an expensive one.' },
	{ topic: 'Mouse', q: 'Do I need a special mouse for the typing test?', a: 'No. In the test the mouse is only used to start the passage, move the keyboard-layout panel and submit. Any basic wired optical mouse, such as the Dell MS116 or Logitech M90, is enough; a mouse pad keeps it tracking smoothly.' },
	{ topic: 'Books', q: 'Are typing books useful for SSC typing preparation?', a: 'Books give you passages for untimed accuracy drills, but speed comes from timed practice that counts errors the way the exam does. Use a book for drills and free online mock tests for exam-style timing and error reports.' }
];

// One FAQPage schema for both visible FAQ lists, plus the breadcrumb.
const typeGearStructuredData = [
	{
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: [...keyboardGuide, ...typeGearFaqs].map((f) => ({
			'@type': 'Question',
			name: f.q,
			acceptedAnswer: { '@type': 'Answer', text: f.a }
		}))
	},
	{
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://typinghub.in/' },
			{ '@type': 'ListItem', position: 2, name: 'TypeGear Store', item: 'https://typinghub.in/typegear' }
		]
	}
];

const TypeGear: React.FC = () => {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const location = useLocation();
	const { user, isAuthenticated, logout } = useAuth();

	const [searchTerm, setSearchTerm] = useState('');
	const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
	const [selectedCategory, setSelectedCategory] = useState<string>('all');
	const [sortBy, setSortBy] = useState<'featured' | 'name' | 'price-low' | 'price-high' | 'discount'>('featured');
	// "Sold by" filter (Flipkart-style): partner links, TypeGear stock or local sellers.
	const [soldBy, setSoldBy] = useState<'all' | 'partner' | 'self' | 'vendor'>('all');
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isSearching, setIsSearching] = useState(false);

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

	// The cart, checkout and orders panels open on top of the page like any
	// dialog. Ads underneath are not hidden: AdSense does not allow hiding a
	// placed ad (support.google.com/adsense/answer/1354736).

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

	// The product page sends buyers here with ?cart=open, ?checkout=1 or
	// ?view=orders after adding an item (its "Buy now" used to be an alert).
	useEffect(() => {
		const wantsCheckout = searchParams.get('checkout') === '1';
		const wantsCart = searchParams.get('cart') === 'open';
		const wantsOrders = searchParams.get('view') === 'orders';
		if (!wantsCheckout && !wantsCart && !wantsOrders) return;
		if (wantsCheckout && cartItems.length > 0) setIsCheckoutModalOpen(true);
		else if (wantsCart || wantsCheckout) setIsCartModalOpen(true);
		if (wantsOrders) setIsUserOrdersModalOpen(true);
		const next = new URLSearchParams(searchParams);
		next.delete('checkout');
		next.delete('cart');
		next.delete('view');
		setSearchParams(next, { replace: true });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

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

	// Tracks the previous auth state so a login transition can be detected.
	const prevAuthRef = useRef(isAuthenticated);

	// On Auth Login State Change: Load user's saved cart from MongoDB
	useEffect(() => {
		// Capture the login transition SYNCHRONOUSLY, before any await.
		//
		// This used to be read inside the async body, after `await
		// cartAPI.getCart(...)`. By then the separate auth-tracking effect below
		// had already advanced prevAuthRef, so `justLoggedIn` was ALWAYS false —
		// the merge branch was dead code and signing in silently replaced the
		// guest cart with the (usually empty) server cart.
		const justLoggedIn = !prevAuthRef.current && isAuthenticated;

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

	// Clears the local cart on explicit logout. The ref itself is declared above
	// the cart-loading effect, which must read its PREVIOUS value.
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

	// Product coupons only, with the same rule the server applies to the order.
	// The old global codes (TYPING10, DEST20) were never honoured by the server,
	// so the cart showed one total and Razorpay charged another.
	const discountAmount = useMemo(() => {
		if (!appliedCoupon) return 0;
		const code = appliedCoupon.code.toUpperCase();
		let specificDiscount = 0;
		cartItems.forEach(item => {
			if (item.product.couponCode && item.product.couponCode.toUpperCase() === code) {
				const value = Number(item.product.couponDiscount) || 0;
				const perUnit = item.product.couponType === 'percentage'
					? Math.round((item.product.discountedPrice * Math.min(90, value)) / 100)
					: Math.min(value, item.product.discountedPrice - 1);
				specificDiscount += Math.max(0, perUnit) * item.quantity;
			}
		});
		return specificDiscount;
	}, [appliedCoupon, cartItems]);

	const finalTotalPrice = useMemo(() => {
		return Math.max(0, subtotalPrice - discountAmount);
	}, [subtotalPrice, discountAmount]);

	const handleApplyCoupon = () => {
		const code = couponInput.trim().toUpperCase();
		if (!code) return;

		// Product-specific coupons set in the admin panel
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

		setAppliedCoupon(null);
		setCouponError('This code does not apply to the items in your cart.');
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
			const trackedUrl = getAffiliateHref(product, 'store');
			if (trackedUrl && trackedUrl !== '#') {
				trackAffiliateClick(product, 'store');
				window.open(trackedUrl, '_blank', 'noopener,noreferrer');
			}
			return;
		}

		const { orderable, left } = productAvailability(product);
		if (!orderable) {
			setToastMessage('This product is out of stock right now.');
			setTimeout(() => setToastMessage(null), 3000);
			return;
		}

		setCartItems(prev => {
			const existingIndex = prev.findIndex(item => (item.product._id || item.product.slug) === (product._id || product.slug));
			let updated: CartItem[];
			if (existingIndex > -1) {
				updated = [...prev];
				updated[existingIndex] = {
					...updated[existingIndex],
					quantity: Math.min(left, 20, Number(updated[existingIndex].quantity || 0) + 1)
				};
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
					const cap = Math.min(20, productAvailability(item.product).left || Number(item.quantity || 1));
					const newQty = Math.min(cap, Number(item.quantity || 0) + delta);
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

				// No page/limit: the API helper walks every page (100 per page), so the
				// store never silently stops at the first 100 products.
				const response = await productAPI.getAllProducts();
				if (response.products && Array.isArray(response.products)) {
					setProducts(response.products);
				} else {
					setProducts([]);
				}
			} catch (err) {
				console.error('Error fetching live products:', err);
				setProducts([]);
				setError('Unable to load products. Please refresh.');
			} finally {
				setLoading(false);
			}
		};

		fetchProducts();
	}, []);

	// Links such as /typegear#tg-guide-heading land on that section once the
	// product grid above it has rendered.
	useEffect(() => {
		if (loading || !location.hash) return;
		const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
		if (target) target.scrollIntoView({ block: 'start' });
	}, [loading, location.hash]);

	// Client-side filtering & sorting
	const filteredProducts = useMemo(() => {
		// Free-text search understands queries such as "best keyboard for ssc cgl",
		// "mouse under 300" or "wireless keyboard" (see utils/storeSearch).
		const ranked = searchStoreProducts(products, searchTerm);
		let filtered = (ranked || products).filter(product => {
			if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
			const kind = product.productType === 'self' ? 'self' : product.productType === 'vendor' ? 'vendor' : 'partner';
			if (soldBy !== 'all' && kind !== soldBy) return false;
			return true;
		});

		// A search keeps its relevance order under "Recommended".
		if (ranked && sortBy === 'featured') return filtered;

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
	}, [products, searchTerm, sortBy, soldBy, selectedCategory]);

	const soldByCounts = useMemo(() => {
		const counts = { partner: 0, self: 0, vendor: 0 };
		products.forEach(p => {
			if (p.productType === 'self') counts.self += 1;
			else if (p.productType === 'vendor') counts.vendor += 1;
			else counts.partner += 1;
		});
		return counts;
	}, [products]);

	const categories = [
		{ id: 'all', name: 'All Products', icon: faSearch },
		{ id: 'keyboard', name: 'Keyboards', icon: faKeyboard },
		{ id: 'mouse', name: 'Mouse & Pads', icon: faLaptop },
		{ id: 'laptop', name: 'Laptops', icon: faLaptop },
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
				<title>Best Keyboard for SSC Typing Test — TypeGear | TypingHub</title>
				<meta name="description" content="Which keyboard SSC typing tests use and what to practise on: full-size keyboards, mice, laptops and study gear for SSC CGL, CHSL and RRB NTPC, budget to premium." />
				<meta name="keywords" content="best keyboard for ssc typing test, keyboard used in ssc typing test, best keyboard for ssc cgl typing test, keyboard for typing practice, keyboard under 500, typing test keyboard, mouse for typing, laptop for typing practice" />
				<link rel="canonical" href="https://typinghub.in/typegear" />
				<link rel="preconnect" href="https://m.media-amazon.com" />
				<link rel="preconnect" href="https://rukminim2.flixcart.com" />
				{typeGearStructuredData.map((data) => (
					<script key={data['@type']} type="application/ld+json">{JSON.stringify(data)}</script>
				))}
			</Helmet>
			<h1 className="tg-sr-only">TypeGear Store: keyboards, mice and typing gear for SSC and RRB typing test practice</h1>

			{/* Amazon-Style E-Commerce Store Header & Hero Navigation */}
			<div className="amazon-store-header-wrap">
				{/* Top Main Navigation Bar */}
				<div className="amazon-top-bar">
					<div className="amazon-top-bar-inner">
						{/* Left: Location Widget */}
						<div className="amazon-location-box" title="Delivering across India">
							<FontAwesomeIcon icon={faMapMarkerAlt} className="amazon-location-icon" />
							<div className="amazon-location-text">
								<span className="amazon-subtext">Partner listings across India</span>
								<strong className="amazon-maintext">Amazon &amp; Flipkart delivery</strong>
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
								<option value="laptop">Laptops</option>
								<option value="wrist-rest">Wrist Rests</option>
								<option value="lighting">Lighting</option>
								<option value="furniture">Furniture</option>
								<option value="audio">Audio</option>
								<option value="books">Books &amp; Guides</option>
								<option value="accessories">Accessories</option>
							</select>

							<input
								type="text"
								placeholder="Try “keyboard for SSC CGL” or “mouse under 300”"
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
								<div className="typegear-account-dropdown-wrap" onClick={e => e.stopPropagation()}>
									<button 
										className="amazon-action-btn account-btn typegear-account-logged-in" 
										onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
										title="My Profile Options & Orders"
									>
										<span className="typegear-account-avatar-badge" aria-hidden="true">
											{user.name ? user.name.trim().charAt(0).toUpperCase() : <FontAwesomeIcon icon={faUserCheck} />}
										</span>
										<div className="typegear-account-text-wrap">
											<span className="amazon-subtext">Hello, {user.name?.split(' ')[0] || 'User'}</span>
											<strong className="amazon-maintext">
												My Account <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 9, marginLeft: 4 }} />
											</strong>
										</div>
									</button>

									{isAccountDropdownOpen && (
										<div className="typegear-account-dropdown" onClick={e => e.stopPropagation()}>
											{/* User Identity Header Card */}
											<div className="dropdown-user-header">
												<div className="dropdown-user-avatar-wrap">
													<div className="dropdown-user-avatar">
														{user.name ? user.name.trim().charAt(0).toUpperCase() : <FontAwesomeIcon icon={faUser} />}
													</div>
													<span className="dropdown-user-verified-badge" title="Verified Customer">
														<FontAwesomeIcon icon={faShieldAlt} />
													</span>
												</div>
												<div className="dropdown-user-meta">
													<strong className="dropdown-user-name">{user.name || 'Candidate'}</strong>
													<span className="dropdown-user-email">{user.email || user.mobile}</span>
													<span className="dropdown-student-pill">
														<FontAwesomeIcon icon={faAward} /> Verified Customer
													</span>
												</div>
											</div>

											<div className="dropdown-section-label">Account Options</div>

											{/* Interactive Navigation Items */}
											<div className="dropdown-items-list">
												<button 
													type="button" 
													className="dropdown-nav-card" 
													onClick={() => { setIsAccountDropdownOpen(false); setShowProfileModal(true); }}
												>
													<div className="dnc-icon-box dnc-icon-blue">
														<FontAwesomeIcon icon={faUser} />
													</div>
													<div className="dnc-text-wrap">
														<span className="dnc-title">My Profile &amp; Details</span>
														<span className="dnc-desc">Name, email &amp; saved shipping info</span>
													</div>
													<FontAwesomeIcon icon={faChevronRight} className="dnc-arrow" />
												</button>

												<button 
													type="button" 
													className="dropdown-nav-card" 
													onClick={() => { setIsAccountDropdownOpen(false); setIsUserOrdersModalOpen(true); }}
												>
													<div className="dnc-icon-box dnc-icon-emerald">
														<FontAwesomeIcon icon={faBox} />
													</div>
													<div className="dnc-text-wrap">
														<span className="dnc-title">My Orders &amp; Invoices</span>
														<span className="dnc-desc">Order tracking &amp; delivery updates</span>
													</div>
													<FontAwesomeIcon icon={faChevronRight} className="dnc-arrow" />
												</button>

												<button 
													type="button" 
													className="dropdown-nav-card" 
													onClick={() => { setIsAccountDropdownOpen(false); navigate('/typing-course'); }}
												>
													<div className="dnc-icon-box dnc-icon-purple">
														<FontAwesomeIcon icon={faGraduationCap} />
													</div>
													<div className="dnc-text-wrap">
														<span className="dnc-title">Typing Courses</span>
														<span className="dnc-desc">Access typing test preparations</span>
													</div>
													<FontAwesomeIcon icon={faChevronRight} className="dnc-arrow" />
												</button>
											</div>

											<div className="dropdown-divider" />

											{/* Logout Option */}
											<div className="dropdown-footer">
												<button 
													type="button" 
													className="dropdown-logout-btn" 
													onClick={() => {
														setIsAccountDropdownOpen(false);
														logout();
														setCartItems([]);
														localStorage.removeItem('typegear_cart_items');
													}}
												>
													<div className="dnc-icon-box dnc-icon-red">
														<FontAwesomeIcon icon={faSignOutAlt} />
													</div>
													<div className="dnc-text-wrap">
														<span className="dnc-title">Log Out</span>
														<span className="dnc-desc">Sign out of store session</span>
													</div>
												</button>
											</div>
										</div>
									)}
								</div>
							) : (
								<button
									className="amazon-action-btn account-btn typegear-account-logged-out"
									onClick={() => { setAuthModalType('login'); setIsAuthModalOpen(true); }}
									title="Click to Sign In / Register"
								>
									<span className="typegear-account-avatar-badge" aria-hidden="true">
										<FontAwesomeIcon icon={faUser} />
									</span>
									<div className="typegear-account-text-wrap">
										<span className="amazon-subtext">Hello, Sign In</span>
										<strong className="amazon-maintext">Account &amp; Orders</strong>
									</div>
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

			{/* Shop: banners, categories and one filterable grid */}
			<div className="products-container">
				<StoreFront
					products={products}
					filtered={filteredProducts}
					loading={loading}
					error={error}
					searchTerm={searchTerm}
					onClearSearch={() => { setSearchTerm(''); setSoldBy('all'); }}
					category={selectedCategory}
					onCategory={setSelectedCategory}
					sortBy={sortBy}
					onSort={setSortBy}
					soldBy={soldBy}
					onSoldBy={setSoldBy}
					soldByCounts={soldByCounts}
					onAddToCart={handleAddToCart}
					cartCount={totalCartCount}
					cartTotal={subtotalPrice}
					onOpenCart={() => setIsCartModalOpen(true)}
				/>
			</div>
			<AdSlot kind="display" />

			{/* How buying works */}
			<section className="why-typinghub-section th-scope" style={{ marginTop: '16px' }}>
				<SectionHead id="tg-how-heading" icon={faClipboardCheck} title="How Buying Works on TypeGear" sub="Who you buy from, how you pay and where to track your order." badge="Before You Buy" />
				<div className="why-grid-container">
					<div className="th-card th-feature-card orange">
						<div className="th-icon orange"><FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" /></div>
						<span className="th-pill">Amazon &amp; Flipkart</span>
						<h3>Partner Listings</h3>
						<p>“Buy on Amazon / Flipkart” opens the product on that site. You order and pay there; delivery, returns and warranty follow that listing.</p>
					</div>
					<div className="th-card th-feature-card blue">
						<div className="th-icon blue"><FontAwesomeIcon icon={faBox} aria-hidden="true" /></div>
						<span className="th-pill">TypeGear</span>
						<h3>Our Own Stock</h3>
						<p>Add to cart and check out here with UPI, card or net banking through Razorpay. The delivery charge is shown before you pay.</p>
					</div>
					<div className="th-card th-feature-card purple">
						<div className="th-icon purple"><FontAwesomeIcon icon={faMapMarkerAlt} aria-hidden="true" /></div>
						<span className="th-pill">Local Sellers</span>
						<h3>Shops Near You</h3>
						<p>Products marked “Seller” come from local shops we list. You order and pay here and we arrange delivery with the seller.</p>
					</div>
					<div className="th-card th-feature-card green">
						<div className="th-icon green"><FontAwesomeIcon icon={faTruckFast} aria-hidden="true" /></div>
						<span className="th-pill">After You Order</span>
						<h3>Track in My Orders</h3>
						<p>Sign in to see order status, payment and the courier tracking number. For any problem, contact support with your order number.</p>
					</div>
				</div>
			</section>

			{/* Buyer's guide — answers to what candidates search before buying */}
			<section className="resources-section-clean th-scope tg-guide" style={{ marginTop: '16px' }} aria-labelledby="tg-guide-heading">
				<SectionHead id="tg-guide-heading" icon={faKeyboard} title="Best Keyboard for SSC CGL, CHSL & RRB NTPC Typing Tests" sub="What the exam centre gives you, what to practise on, and how much to spend." badge="Buyer’s Guide" />
				<FaqList items={keyboardGuide} />
				<p className="tg-guide-links">
					Practise on an exam-style test:{' '}
					<Link to="/ssc-cgl-test">SSC CGL DEST</Link>{' · '}
					<Link to="/ssc-chsl-test">SSC CHSL</Link>{' · '}
					<Link to="/rrb-ntpc-test">RRB NTPC</Link>{' · '}
					<Link to="/typing-test">Free typing test</Link>
				</p>
			</section>
			<AdSlot kind="in-article" />
			{/* Why Choose TypeGear */}
			<section className="why-typinghub-section th-scope" style={{ marginTop: '16px' }}>
				<SectionHead id="tg-why-heading" icon={faShieldAlt} title="Why Choose TypeGear Products?" sub="Hardware and study gear picked for government typing exam candidates." badge="4 Reasons" />

				<div className="why-grid-container">
					<div className="th-card th-feature-card blue">
						<div className="th-icon blue"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></div>
						<span className="th-pill">Exam Focused</span>
						<h3>Picked for Exam Practice</h3>
						<p>Full-size keyboards and accessories chosen for SSC, RRB NTPC and court typing practice, not gaming.</p>
					</div>
					<div className="th-card th-feature-card green">
						<div className="th-icon green"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /></div>
						<span className="th-pill">Trusted Marketplaces</span>
						<h3>Known Sellers</h3>
						<p>Links go to Amazon and Flipkart listings or the TypeGear store. Check the seller name on the listing before you buy.</p>
					</div>
					<div className="th-card th-feature-card orange">
						<div className="th-icon orange"><FontAwesomeIcon icon={faChair} aria-hidden="true" /></div>
						<span className="th-pill">Ergonomics</span>
						<h3>Strain-Free Practice</h3>
						<p>Wrist rests and anti-slip desk pads that help with wrist fatigue during long 15-minute practice sessions.</p>
					</div>
					<div className="th-card th-feature-card purple">
						<div className="th-icon purple"><FontAwesomeIcon icon={faTag} aria-hidden="true" /></div>
						<span className="th-pill">Live Prices</span>
						<h3>Deals When Available</h3>
						<p>Discounts shown are the seller’s current price and change often. Compare before you order.</p>
					</div>
				</div>
			</section>

			{/* Frequently Asked Questions — same cards as the Home FAQ */}
			<section className="faq-section-clean th-scope" style={{ marginTop: '16px' }}>
				<SectionHead id="tg-faq-heading" icon={faQuestionCircle} title="Frequently Asked Questions" sub="Quick answers on TypeGear orders, shipping and affiliate links." badge={`${typeGearFaqs.length} Questions`} />
				<FaqList items={typeGearFaqs} />
			</section>
			<AdSlot kind="multiplex" />

			{/* Aspirants Community */}
			<section className="achievements-section-clean" style={{ marginTop: '16px' }}>
				<SectionHead id="tg-community-heading" icon={faRocket} title="Join Government Exam Typing Aspirants" sub="Passage PDFs, hardware tips and exam updates for SSC, RRB and state typing exams." badge="Community" />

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
					As an Amazon Associate TypingHub earns from qualifying purchases, and we may earn a commission from other partner shops at no extra cost to you.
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
									<h4 className="empty-title">Cart is for TypeGear stock only</h4>
									<p className="empty-sub">
										Amazon and Flipkart items open on the seller site and are not added here. Use this cart when you sell a keyboard or accessory from TypeGear inventory.
									</p>

									<div className="empty-cart-perks">
										<div className="empty-perk-item">Partner listings open in a new tab</div>
										<div className="empty-perk-item">Razorpay checkout is only for stock you ship</div>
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
													src={productImageAt(item.product.images[0] || '/images/Main_LOGO.webp', 160)}
													alt={item.product.title}
													className="cart-item-img"
													loading="lazy"
													decoding="async"
													onError={(e) => { e.currentTarget.src = '/images/Main_LOGO.webp'; }}
												/>
											</div>
											<div className="cart-item-details">
												<h4 className="cart-item-title">{item.product.title}</h4>
												{item.product.couponCode && (
													<div className="cart-item-coupon-hint" style={{ fontSize: '11px', color: '#ea580c', fontWeight: 600, marginTop: '2px' }}>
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
														navigate(`/products/${item.product.slug || item.product._id || item.product.id}`);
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
											placeholder="Coupon code"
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
										<span>Shipping (TypeGear stock)</span>
										<span className="free-shipping-tag">As quoted at checkout</span>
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
									<span>Razorpay checkout</span>
									<span>TypeGear stock only</span>
									<span>Partner items open on their site</span>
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
				onOrderSuccess={(orderData, paid) => {
					setCartItems([]);
					localStorage.removeItem('typegear_cart_items');
					const orderId = typeof orderData === 'object' ? orderData.orderId : orderData;
					// Only claim success when the payment actually went through.
					// This used to say "placed successfully" even when the charge
					// failed or the customer cancelled the Razorpay popup.
					setToastMessage(
						paid
							? `🎉 Order ${orderId} placed successfully!`
							: `Order ${orderId} saved — payment is still pending. Complete payment from My Orders.`
					);
					if (typeof orderData === 'object' && orderData) {
						setUserOrders(prev => [orderData, ...prev.filter(o => o.orderId !== orderData.orderId)]);
					}
					setTimeout(() => setToastMessage(null), 6000);
					setIsUserOrdersModalOpen(true);
				}}
			/>

			{/* User Orders Side Drawer / Modal */}
			{isUserOrdersModalOpen && (
				<div className="cart-modal-overlay" onClick={() => setIsUserOrdersModalOpen(false)}>
					<div className="cart-modal-container" onClick={e => e.stopPropagation()} style={{ width: 540, maxWidth: '90vw', fontFamily: "inherit" }}>

						{/* Header: Icon + Heading + Close Button in ONE Horizontal Line */}
						<div className="cart-modal-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
							<div className="cart-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
								<FontAwesomeIcon icon={faBox} style={{ color: '#2563eb', fontSize: 18 }} />
								<h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a', fontFamily: "inherit" }}>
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
									fontFamily: "inherit"
								}}
							>
								Close
							</button>
						</div>

						<div className="cart-modal-body" style={{ padding: 18, maxHeight: '80vh', overflowY: 'auto', fontFamily: "inherit" }}>
							{ordersLoading ? (
								<div style={{ textAlign: 'center', padding: 30, color: '#64748b', fontSize: 13, fontFamily: "inherit" }}>
									Loading your orders...
								</div>
							) : userOrders.length === 0 ? (
								<div style={{ textAlign: 'center', padding: 30, color: '#64748b', fontFamily: "inherit" }}>
									<FontAwesomeIcon icon={faBox} style={{ fontSize: 36, color: '#cbd5e1', marginBottom: 10 }} />
									<p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>You haven't placed any TypeGear orders yet.</p>
								</div>
							) : (
								<div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
									{userOrders.map(order => (
										<div key={order.orderId} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, boxShadow: '0 2px 8px rgba(15,23,42,0.04)', fontFamily: "inherit" }}>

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
													fontFamily: "inherit"
												}}>
													● {order.orderStatus}
												</span>
											</div>

											{/* Items List */}
											<div style={{ fontSize: 12.5, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4, fontFamily: "inherit" }}>
												<strong style={{ fontSize: 12.5, color: '#0f172a' }}>Order Items:</strong>
												{order.items.map((it: any, i: number) => (
													<div key={i} style={{ display: 'flex', justifyContent: 'space-between', color: '#475569', fontSize: 12.5 }}>
														<span>• {it.product?.title || 'TypeGear Item'} (x{it.quantity})</span>
														<strong>₹{(it.price * it.quantity).toLocaleString('en-IN')}</strong>
													</div>
												))}
											</div>

											{/* Delivery Address */}
											<div style={{ fontSize: 12, color: '#64748b', marginTop: 2, fontFamily: "inherit" }}>
												<strong>Deliver To:</strong> {order.shippingAddress?.fullName}, {order.shippingAddress?.city} ({order.shippingAddress?.pincode})
											</div>

											{/* Courier & Tracking Box */}
											{order.courierPartner && (
												<div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 8, borderRadius: 8, fontSize: 12, color: '#15803d', fontFamily: "inherit" }}>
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
											<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #cbd5e1', paddingTop: 8, marginTop: 2, fontSize: 13, fontFamily: "inherit" }}>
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
					<div className="cart-modal-container" onClick={e => e.stopPropagation()} style={{ width: 480, maxWidth: '90vw', fontFamily: "inherit" }}>

						{/* Header: Icon + Heading + Close Text Button in ONE Horizontal Line */}
						<div className="cart-modal-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
							<div className="cart-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
								<FontAwesomeIcon icon={faUser} style={{ color: '#2563eb', fontSize: 17 }} />
								<h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a', fontFamily: "inherit" }}>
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
									fontFamily: "inherit"
								}}
							>
								Close
							</button>
						</div>

						<div className="cart-modal-body" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, fontFamily: "inherit" }}>
							<div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, fontFamily: "inherit" }}>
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
									<strong style={{ color: '#2563eb', fontWeight: 800 }}>TypingHub account</strong>
								</div>
							</div>

							<button
								className="checkout-primary-btn"
								style={{ width: '100%', justifyContent: 'center', padding: '11px', borderRadius: 8, fontSize: 13.5, fontWeight: 800, fontFamily: "inherit" }}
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
