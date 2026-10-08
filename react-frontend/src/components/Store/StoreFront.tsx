import React, { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
	faArrowRight, faChevronDown, faChevronRight, faHandSparkles, faKeyboard, faMouse, faSearch, faShoppingCart, faTimes
} from '@fortawesome/free-solid-svg-icons';
import ProductCard from '../ProductCard/ProductCard';
import { Product } from '../../types/Product';
import './StoreFront.css';

type SortKey = 'featured' | 'name' | 'price-low' | 'price-high' | 'discount';
type SoldBy = 'all' | 'partner' | 'self' | 'vendor';

interface StoreFrontProps {
	products: Product[];
	filtered: Product[];
	loading: boolean;
	error: string | null;
	searchTerm: string;
	onClearSearch: () => void;
	category: string;
	onCategory: (id: string) => void;
	sortBy: SortKey;
	onSort: (sort: SortKey) => void;
	soldBy: SoldBy;
	onSoldBy: (value: SoldBy) => void;
	soldByCounts: { partner: number; self: number; vendor: number };
	onAddToCart: (product: Product) => void;
	cartCount: number;
	cartTotal: number;
	onOpenCart: () => void;
}

const PRICE_BANDS = [
	{ id: 'all', label: 'Any price', min: 0, max: Infinity },
	{ id: 'u500', label: 'Under ₹500', min: 0, max: 499.99 },
	{ id: '500-1000', label: '₹500 – ₹1,000', min: 500, max: 1000 },
	{ id: '1000-2500', label: '₹1,000 – ₹2,500', min: 1000.01, max: 2500 },
	{ id: 'o2500', label: 'Above ₹2,500', min: 2500.01, max: Infinity }
];

const BANNERS = [
	{ category: 'keyboard', eyebrow: 'Exam-hall feel', title: 'Full-size keyboards', sub: 'Numeric keypad layouts like SSC & RRB centres', tone: 'navy', icon: faKeyboard },
	{ category: 'mouse', eyebrow: 'Smooth control', title: 'Mice & desk mats', sub: 'Wired, wireless and extended pads', tone: 'green', icon: faMouse },
	{ category: 'wrist-rest', eyebrow: 'Long practice', title: 'Wrist comfort', sub: 'Memory-foam rests for 15-minute tests', tone: 'orange', icon: faHandSparkles }
];

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/**
 * The shop below the TypeGear header (whose pills pick the category):
 * promo banners when browsing, then one filterable grid of every product (or of the chosen
 * category / search);
 * and a floating cart bar while the cart has items.
 */
const StoreFront: React.FC<StoreFrontProps> = ({
	products, filtered, loading, error, searchTerm, onClearSearch, category, onCategory,
	sortBy, onSort, soldBy, onSoldBy, soldByCounts, onAddToCart, cartCount, cartTotal, onOpenCart
}) => {
	const [priceBand, setPriceBand] = useState('all');
	const [visible, setVisible] = useState(20);
	const browsing = !searchTerm.trim() && category === 'all';

	const counts = useMemo(() => {
		const map = new Map<string, number>();
		products.forEach((p) => map.set(p.category, (map.get(p.category) || 0) + 1));
		return map;
	}, [products]);

	const band = PRICE_BANDS.find((b) => b.id === priceBand) || PRICE_BANDS[0];
	const results = useMemo(
		() => filtered.filter((p) => p.discountedPrice >= band.min && p.discountedPrice <= band.max),
		[filtered, band]
	);

	const banners = BANNERS.filter((b) => counts.get(b.category));
	const showSoldBy = [soldByCounts.partner, soldByCounts.self, soldByCounts.vendor].filter((n) => n > 0).length > 1;

	const openCategory = (id: string) => {
		onCategory(id);
		setPriceBand('all');
		setVisible(20);
		window.requestAnimationFrame(() => {
			document.getElementById('sf-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	};

	if (loading) {
		return (
			<div className="sf">
				<div className="sf-grid">{Array.from({ length: 10 }).map((_, i) => <div key={i} className="sf-skel-card" />)}</div>
			</div>
		);
	}

	return (
		<div className="sf">
			{error && <div className="sf-error" role="alert">{error}</div>}

			{browsing && products.length > 0 && (
				<>
					{banners.length > 0 && (
						<div className="sf-banners">
							{banners.map((b) => (
								<button type="button" key={b.category} className={`sf-banner sf-banner--${b.tone}`} onClick={() => openCategory(b.category)}>
									<span className="sf-banner-copy">
										<span className="sf-banner-eyebrow">{b.eyebrow}</span>
										<strong>{b.title}</strong>
										<span className="sf-banner-sub">{b.sub}</span>
										<span className="sf-banner-cta">Shop now <FontAwesomeIcon icon={faArrowRight} /></span>
									</span>
									<FontAwesomeIcon icon={b.icon} className="sf-banner-art" aria-hidden="true" />
								</button>
							))}
						</div>
					)}
				</>
			)}

			<section className="sf-results" id="sf-results" aria-label="Products">
				<div className="sf-bar">
					<div className="sf-chips" role="group" aria-label="Filters">
						{!browsing && (
							<button type="button" className="sf-chip sf-chip--clear" onClick={() => { onCategory('all'); onClearSearch(); setPriceBand('all'); }}>
								<FontAwesomeIcon icon={faTimes} /> Clear
							</button>
						)}
						{PRICE_BANDS.map((b) => (
							<button
								type="button"
								key={b.id}
								className={`sf-chip${priceBand === b.id ? ' is-active' : ''}`}
								aria-pressed={priceBand === b.id}
								onClick={() => { setPriceBand(b.id); setVisible(20); }}
							>
								{b.label}
							</button>
						))}
					</div>
					<div className="sf-tools">
						{showSoldBy && (
							<label className="sf-tool">
								<span>Sold by</span>
								<select value={soldBy} onChange={(e) => onSoldBy(e.target.value as SoldBy)}>
									<option value="all">All sellers</option>
									{soldByCounts.partner > 0 && <option value="partner">Amazon &amp; Flipkart</option>}
									{soldByCounts.self > 0 && <option value="self">TypeGear</option>}
									{soldByCounts.vendor > 0 && <option value="vendor">Local sellers</option>}
								</select>
							</label>
						)}
						<label className="sf-tool">
							<span>Sort</span>
							<select value={sortBy} onChange={(e) => onSort(e.target.value as SortKey)}>
								<option value="featured">Recommended</option>
								<option value="price-low">Price: low to high</option>
								<option value="price-high">Price: high to low</option>
								<option value="discount">Biggest discount</option>
								<option value="name">Name A–Z</option>
							</select>
						</label>
					</div>
				</div>

				{results.length > 0 ? (
					<>
						<div className="sf-grid">
							{results.slice(0, visible).map((p) => (
								<ProductCard key={p._id || p.slug} product={p} onAddToCart={onAddToCart} />
							))}
						</div>
						{results.length > visible && (
							<div className="sf-more">
								<p className="sf-more-count" aria-live="polite">
									Showing {visible} of {results.length} products
								</p>
								<button type="button" onClick={() => setVisible((v) => v + 20)}>
									Show more <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
								</button>
							</div>
						)}
					</>
				) : (
					<div className="sf-empty">
						<FontAwesomeIcon icon={faSearch} className="sf-empty-icon" />
						<h3>{products.length === 0 ? 'New products are on the way' : 'Nothing matches these filters'}</h3>
						<p>{products.length === 0 ? 'Keyboards and typing gear are being added. Check back soon.' : 'Try another word, category or price range.'}</p>
						{products.length > 0 && (
							<button type="button" onClick={() => { onCategory('all'); onClearSearch(); setPriceBand('all'); }}>Show all products</button>
						)}
					</div>
				)}
			</section>

			{cartCount > 0 && (
				<button type="button" className="sf-cartbar" onClick={onOpenCart}>
					<span className="sf-cartbar-icon"><FontAwesomeIcon icon={faShoppingCart} /></span>
					<span className="sf-cartbar-text">
						<strong>{cartCount} item{cartCount === 1 ? '' : 's'}</strong>
						<span>{rupees(cartTotal)}</span>
					</span>
					<span className="sf-cartbar-cta">View cart <FontAwesomeIcon icon={faChevronRight} /></span>
				</button>
			)}
		</div>
	);
};

export default StoreFront;
