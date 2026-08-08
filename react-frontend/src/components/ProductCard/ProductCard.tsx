import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt, faShoppingCart, faStar, faEye } from '@fortawesome/free-solid-svg-icons';
import { Product, calculateDiscountPercent, getAffiliateBuyLabel, getTrackedAffiliateUrl } from '../../types/Product';
import './ProductCard.css';

interface ProductCardProps {
	product: Product;
	onBuyNow?: (product: Product) => void;
	onAddToCart?: (product: Product) => void;
}

const formatCurrency = (amount: number, currency: string = 'INR'): string => {
	try {
		return `₹${amount.toLocaleString('en-IN')}`;
	} catch {
		return `₹${amount}`;
	}
};

const ProductCard: React.FC<ProductCardProps> = ({ product, onBuyNow, onAddToCart }) => {
	const navigate = useNavigate();

	const {
		_id, title, slug, images, originalPrice, discountedPrice, currency,
		affiliateUrl, buyUrl, vendor, productType = 'affiliate',
		brand = 'TypeGear', sellerName = 'TypeGear Official'
	} = product;

	const discountPercent = calculateDiscountPercent(originalPrice, discountedPrice);
	const imageList = images && images.length > 0 ? images : ['/images/Main_LOGO.webp'];
	const mainImage = imageList[0];

	const rating = typeof product.rating === 'number' ? product.rating : 4.5;
	const reviewCount = typeof product.reviewCount === 'number' ? product.reviewCount : 128;

	const isAffiliate = productType === 'affiliate' || Boolean(affiliateUrl && !productType);
	const targetBuyUrl = buyUrl || affiliateUrl || '#';

	const vendorBadgeText = productType === 'self' 
		? 'OFFICIAL' 
		: (productType === 'vendor' 
			? `SELLER: ${sellerName?.toUpperCase() || 'LOCAL'}` 
			: (vendor ? vendor.toUpperCase() : 'AFFILIATE'));

	const vendorBadgeClass = productType === 'self' 
		? 'vendor-self' 
		: (productType === 'vendor' ? 'vendor-partner' : `vendor-${vendor || 'other'}`);

	const handleCardClick = () => {
		const targetSlug = slug || _id;
		if (targetSlug) {
			navigate(`/products/${targetSlug}`);
		}
	};

	const handleBuyAction = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (onBuyNow) return onBuyNow(product);

		if (isAffiliate && targetBuyUrl !== '#') {
			const trackedUrl = getTrackedAffiliateUrl(targetBuyUrl, slug || 'deal', 'store');
			window.open(trackedUrl, '_blank', 'noopener,noreferrer');
		} else {
			if (onAddToCart) {
				onAddToCart(product);
			} else {
				alert(`🛒 Product "${title}" added to your TypeGear Cart!`);
			}
		}
	};

	const renderStars = (ratingVal: number) => {
		const stars = [];
		const fullStars = Math.floor(ratingVal);
		const hasHalf = ratingVal % 1 !== 0;

		for (let i = 0; i < fullStars; i++) {
			stars.push(<FontAwesomeIcon key={`full-${i}`} icon={faStar} className="star full" />);
		}
		if (hasHalf) {
			stars.push(<FontAwesomeIcon key="half" icon={faStar} className="star half" />);
		}
		const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);
		for (let i = 0; i < emptyStars; i++) {
			stars.push(<FontAwesomeIcon key={`empty-${i}`} icon={faStar} className="star empty" />);
		}
		return stars;
	};

	return (
		<Link to={`/products/${slug || _id}`} className="product-card" title={`View details for ${title}`}>
			{/* Product Image Wrapper */}
			<div className="product-image-wrapper">
				<img 
					src={mainImage} 
					alt={title} 
					className="product-image" 
					loading="lazy" 
					onError={(e) => {
						e.currentTarget.onerror = null;
						e.currentTarget.src = '/images/Main_LOGO.webp';
					}}
				/>
				<div className="product-badges-row">
					<span className={`vendor-badge ${vendorBadgeClass}`}>{vendorBadgeText}</span>
					{discountPercent > 0 && (
						<span className="discount-badge">-{discountPercent}% OFF</span>
					)}
				</div>
			</div>

			{/* Product Details Content */}
			<div className="product-content">
				{/* Single-line Truncated Title (Amazon Style) */}
				<h3 className="product-title" title={title}>{title}</h3>

				{/* Pricing: Discounted Price + M.R.P. (Amazon Style) */}
				<div className="product-pricing">
					<span className="discounted">
						{formatCurrency(discountedPrice, currency)}{isAffiliate ? '*' : ''}
					</span>
					{originalPrice > discountedPrice && (
						<span className="original">M.R.P.: {formatCurrency(originalPrice, currency)}</span>
					)}
				</div>

				{/* Action Buttons: View Details & Buy/Cart */}
				<div className="product-actions" onClick={e => e.stopPropagation()}>
					<span 
						className="btn quick-view-btn" 
						title="View full details on dedicated page"
					>
						<FontAwesomeIcon icon={faEye} style={{ marginRight: '4px' }} />
						<span>View Details</span>
					</span>

					<button 
						className={`btn buy-btn ${isAffiliate ? 'affiliate-cta' : 'self-cta'}`} 
						onClick={handleBuyAction}
					>
						{isAffiliate ? (
							<>
								<span>{getAffiliateBuyLabel(product)}</span>
								<FontAwesomeIcon icon={faExternalLinkAlt} className="cta-icon" />
							</>
						) : (
							<>
								<span>{productType === 'vendor' ? 'Buy from Seller' : 'Add to Cart'}</span>
								<FontAwesomeIcon icon={faShoppingCart} className="cta-icon" />
							</>
						)}
					</button>
				</div>
			</div>
		</Link>
	);
};

export default ProductCard;
