import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt, faShoppingCart, faTimes, faShieldAlt, faTruck, faStar, faCheck } from '@fortawesome/free-solid-svg-icons';
import { Product, calculateDiscountPercent } from '../../types/Product';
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
	const [showModal, setShowModal] = useState(false);
	const [activeImageIndex, setActiveImageIndex] = useState(0);

	const {
		title, slug, images, originalPrice, discountedPrice, currency,
		affiliateUrl, buyUrl, vendor, productType = 'affiliate',
		brand = 'TypeGear', sellerName = 'TypeGear Official',
		description, features = []
	} = product;

	const discountPercent = calculateDiscountPercent(originalPrice, discountedPrice);
	const imageList = images && images.length > 0 ? images : ['/images/Main_LOGO.webp'];
	const mainImage = imageList[activeImageIndex] || imageList[0];

	const rating = typeof product.rating === 'number' ? product.rating : 4.5;
	const reviewCount = typeof product.reviewCount === 'number' ? product.reviewCount : 128;

	const isAffiliate = productType === 'affiliate' || Boolean(affiliateUrl && !productType);
	const targetBuyUrl = buyUrl || affiliateUrl || '#';
	const vendorName = vendor ? vendor.toUpperCase() : 'TYPEGEAR';

	const handleBuyAction = (e?: React.MouseEvent) => {
		if (e) e.stopPropagation();
		if (onBuyNow) return onBuyNow(product);

		if (isAffiliate && targetBuyUrl !== '#') {
			try {
				const url = new URL(targetBuyUrl);
				url.searchParams.set('utm_source', 'typegear');
				url.searchParams.set('utm_medium', 'store');
				url.searchParams.set('utm_campaign', 'products');
				url.searchParams.set('utm_content', slug || 'deal');
				window.open(url.toString(), '_blank', 'noopener,noreferrer');
			} catch {
				window.open(targetBuyUrl, '_blank', 'noopener,noreferrer');
			}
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
		<>
			<div className="product-card" onClick={() => setShowModal(true)}>
				{/* Image Container with Zoom effect */}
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
						<span className={`vendor-badge vendor-${vendor || 'other'}`}>{vendorName}</span>
						{discountPercent > 0 && (
							<span className="discount-badge">-{discountPercent}% OFF</span>
						)}
					</div>
				</div>

				<div className="product-content">
					{/* Brand & Category */}
					<div className="product-brand-row">
						<span className="brand-badge">{brand || sellerName}</span>
						<span className="category-pill">{product.category}</span>
					</div>

					<h3 className="product-title" title={title}>{title}</h3>

					{/* Rating & Reviews */}
					<div className="rating-reviews">
						<div className="stars">{renderStars(rating)}</div>
						<span className="rating-text">{rating.toFixed(1)}</span>
						<span className="review-count">({reviewCount.toLocaleString()})</span>
					</div>

					{/* Pricing */}
					<div className="product-pricing">
						<span className="discounted">{formatCurrency(discountedPrice, currency)}</span>
						{originalPrice > discountedPrice && (
							<span className="original">{formatCurrency(originalPrice, currency)}</span>
						)}
					</div>

					{/* Dynamic CTA */}
					<div className="product-actions" onClick={e => e.stopPropagation()}>
						<button 
							className="btn quick-view-btn" 
							onClick={() => setShowModal(true)}
						>
							Quick View
						</button>
						<button 
							className={`btn buy-btn ${isAffiliate ? 'affiliate-cta' : 'self-cta'}`} 
							onClick={handleBuyAction}
						>
							{isAffiliate ? (
								<>
									<span>Buy on {vendor === 'flipkart' ? 'Flipkart' : 'Amazon'}</span>
									<FontAwesomeIcon icon={faExternalLinkAlt} className="cta-icon" />
								</>
							) : (
								<>
									<span>Add to Cart</span>
									<FontAwesomeIcon icon={faShoppingCart} className="cta-icon" />
								</>
							)}
						</button>
					</div>
				</div>
			</div>

			{/* Product Detail View Modal */}
			{showModal && (
				<div className="product-modal-overlay" onClick={() => setShowModal(false)}>
					<div className="product-modal-container" onClick={e => e.stopPropagation()}>
						<button className="modal-close-btn" onClick={() => setShowModal(false)}>
							<FontAwesomeIcon icon={faTimes} />
						</button>

						<div className="modal-body-grid">
							{/* Image Gallery */}
							<div className="modal-gallery">
								<div className="modal-main-img-wrap">
									<img src={imageList[activeImageIndex] || mainImage} alt={title} className="modal-main-img" />
								</div>
								{imageList.length > 1 && (
									<div className="modal-thumbs">
										{imageList.map((img, idx) => (
											<button 
												key={idx} 
												className={`thumb-btn ${idx === activeImageIndex ? 'active' : ''}`}
												onClick={() => setActiveImageIndex(idx)}
											>
												<img src={img} alt="" />
											</button>
										))}
									</div>
								)}
							</div>

							{/* Product Info & Purchase Options */}
							<div className="modal-info">
								<div className="modal-header">
									<span className="brand-badge">{brand || sellerName}</span>
									<h2 className="modal-title">{title}</h2>
									<div className="rating-reviews">
										<div className="stars">{renderStars(rating)}</div>
										<span className="rating-text">{rating.toFixed(1)} / 5</span>
										<span className="review-count">({reviewCount.toLocaleString()} verified ratings)</span>
									</div>
								</div>

								<div className="modal-pricing-box">
									<div className="price-row">
										<span className="discounted">{formatCurrency(discountedPrice, currency)}</span>
										{originalPrice > discountedPrice && (
											<>
												<span className="original">{formatCurrency(originalPrice, currency)}</span>
												<span className="discount-badge">Save {discountPercent}%</span>
											</>
										)}
									</div>
									<p className="tax-inclusive">Inclusive of all taxes. Free Shipping eligible.</p>
								</div>

								{/* Seller Info */}
								<div className="modal-seller-card">
									<div className="seller-item">
										<FontAwesomeIcon icon={faShieldAlt} className="seller-icon blue" />
										<div>
											<strong>Sold by:</strong> {sellerName}
										</div>
									</div>
									<div className="seller-item">
										<FontAwesomeIcon icon={faTruck} className="seller-icon green" />
										<div>
											<strong>Stock:</strong> {product.stock ? `${product.stock} units available` : 'In Stock'}
										</div>
									</div>
								</div>

								{description && (
									<div className="modal-description">
										<h4>Product Overview</h4>
										<p>{description}</p>
									</div>
								)}

								{features.length > 0 && (
									<div className="modal-features">
										<h4>Key Features</h4>
										<ul>
											{features.map((feat, i) => (
												<li key={i}><FontAwesomeIcon icon={faCheck} className="check-icon" /> {feat}</li>
											))}
										</ul>
									</div>
								)}

								<div className="modal-cta-box">
									<button 
										className={`modal-buy-btn ${isAffiliate ? 'affiliate-cta' : 'self-cta'}`} 
										onClick={handleBuyAction}
									>
										{isAffiliate ? (
											<>
												<span>Buy on {vendor === 'flipkart' ? 'Flipkart' : 'Amazon'}</span>
												<FontAwesomeIcon icon={faExternalLinkAlt} />
											</>
										) : (
											<>
												<span>Buy Now / Add to Cart</span>
												<FontAwesomeIcon icon={faShoppingCart} />
											</>
										)}
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			)}
		</>
	);
};

export default ProductCard;
