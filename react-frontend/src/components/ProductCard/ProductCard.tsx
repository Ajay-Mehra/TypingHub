import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt, faEye, faPlus, faStar } from '@fortawesome/free-solid-svg-icons';
import {
	Product,
	calculateDiscountPercent,
	formatRatingPlus,
	formatReviewCountPlus,
	getAffiliateHref,
	productImageAt,
	isAffiliateProduct,
	productAvailability,
	productSourceLabel
} from '../../types/Product';
import { safeExternalUrl } from '../../utils/safeUrl';
import './ProductCard.css';

interface ProductCardProps {
	product: Product;
	/** Own-stock / local-seller products; partner listings open the partner site. */
	onAddToCart?: (product: Product) => void;
	/** Kept for older callers. */
	onBuyNow?: (product: Product) => void;
}

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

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

/**
 * Store card in the quick-commerce style (Blinkit / Zepto / Amazon Now):
 * the whole card opens the product, and a compact action sits beside the
 * price — ADD for products sold here, "Buy Now ↗" for partner listings.
 */
const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onBuyNow }) => {
	const navigate = useNavigate();
	const affiliate = isAffiliateProduct(product);
	const discount = calculateDiscountPercent(product.originalPrice, product.discountedPrice);
	const image = (product.images && product.images[0]) || '/images/Main_LOGO.webp';
	const source = productSourceLabel(product);
	const sourceTone = product.productType === 'self'
		? 'own'
		: product.productType === 'vendor' ? 'seller' : (product.vendor || 'other');
	const href = affiliate ? safeExternalUrl(getAffiliateHref(product, 'store'), '') : '';
	const availability = productAvailability(product);
	const soldOut = !affiliate && !availability.orderable;
	const detailsPath = `/products/${product.slug || product._id}`;
	const showRating = affiliate && product.reviewCount > 0 && product.rating > 0;

	const openDetails = () => navigate(detailsPath);

	return (
		<article
			className={`product-card${soldOut ? ' is-soldout' : ''}`}
			onClick={openDetails}
			onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) openDetails(); }}
			tabIndex={0}
			aria-label={`${product.title}, ${rupees(product.discountedPrice)}`}
		>
			<div className="pc-media">
				<img
					src={productImageAt(image, 480)}
					alt=""
					loading="lazy"
					decoding="async"
					width={240}
					height={240}
					onError={(e) => {
						// Small rendition missing: try the stored image, then the logo.
						const img = e.currentTarget;
						if (img.dataset.fallback !== 'full' && img.src !== image) {
							img.dataset.fallback = 'full';
							img.src = image;
						} else {
							img.onerror = null;
							img.src = '/images/Main_LOGO.webp';
						}
					}}
				/>
				{discount > 0 && <span className="pc-off">{discount}% OFF</span>}
				<span className={`pc-source pc-source--${sourceTone}`}>
					{product.productType === 'vendor' ? `Seller · ${source}` : source}
				</span>
				{soldOut && <span className="pc-soldout">Out of stock</span>}
				<span className="pc-view" aria-hidden="true"><FontAwesomeIcon icon={faEye} /> View details</span>
			</div>

			<div className="pc-body">
				<h3 className="pc-title" title={product.title}>{product.title}</h3>

				<div className="pc-meta">
					{showRating ? (
						<span className="pc-rating" aria-label={`Rated ${formatRatingPlus(product.rating)} out of 5 by ${formatReviewCountPlus(product.reviewCount)} buyers on ${source}`}>
							<FontAwesomeIcon icon={faStar} aria-hidden="true" /> {formatRatingPlus(product.rating)}
							<em>({formatReviewCountPlus(product.reviewCount)})</em>
						</span>
					) : !affiliate && availability.orderable && availability.left <= 5 ? (
						<span className="pc-left">Only {availability.left} left</span>
					) : null}
				</div>

				<div className="pc-foot">
					<div className="pc-price">
						<strong>{rupees(product.discountedPrice)}</strong>
						{product.originalPrice > product.discountedPrice && <s>{rupees(product.originalPrice)}</s>}
					</div>

					{affiliate ? (
						href ? (
							<a
								className={`pc-btn pc-btn--buy pc-btn--${product.vendor || 'other'}`}
								href={href}
								target="_blank"
								rel="nofollow sponsored noopener noreferrer"
								onClick={(e) => { e.stopPropagation(); trackAffiliateClick(product, 'store_card'); }}
								aria-label={`Buy ${product.title} on ${source}`}
							>
								<span>Buy Now</span>
								<FontAwesomeIcon icon={faExternalLinkAlt} aria-hidden="true" />
							</a>
						) : null
					) : (
						<button
							type="button"
							className="pc-btn pc-btn--add"
							disabled={soldOut}
							onClick={(e) => {
								e.stopPropagation();
								if (onBuyNow) onBuyNow(product);
								else if (onAddToCart) onAddToCart(product);
							}}
							aria-label={`Add ${product.title} to cart`}
						>
							<span>ADD</span>
							<FontAwesomeIcon icon={faPlus} aria-hidden="true" />
						</button>
					)}
				</div>
			</div>
		</article>
	);
};

export default ProductCard;
