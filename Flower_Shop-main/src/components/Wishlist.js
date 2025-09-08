// Wishlist component removed for a fresh implementation

import React from 'react';
import './Wishlist.css';

// Fresh, minimal floating wishlist modal
const Wishlist = ({ items = [], onClose, onRemove, onAddToCart }) => {
	const formatPrice = (price) => new Intl.NumberFormat('en-IN', {
		style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0
	}).format(price);

	return (
		<div className="wishlist-overlay">
			<div className="wishlist-container">
				<div className="wishlist-header">
					<h2>My Wishlist <span style={{color:'#a0aec0', fontWeight:400}}>({items.length})</span></h2>
					<button className="close-wishlist" onClick={onClose}>×</button>
				</div>
				{items.length === 0 ? (
					<div className="empty-wishlist">
						<div className="empty-icon">♡</div>
						<h3>Your wishlist is empty</h3>
						<p>Save your favorite items to buy them later!</p>
					</div>
				) : (
					<div className="wishlist-items-new">
						{items.map(item => (
							<div key={item.id} className="wishlist-card-new">
								<div className="wishlist-card-img-new">
									<img src={item.image} alt={item.name} />
									{item.discount && (
										<span className="wishlist-discount-badge-new">-{item.discount}%</span>
									)}
								</div>
								<div className="wishlist-card-info-new">
									<div className="wishlist-card-title-row-new">
										<h4 className="wishlist-card-title-new">{item.name}</h4>
										<span className="wishlist-card-rating-new">★ {item.rating}</span>
									</div>
									<div className="wishlist-card-category-new">{item.category}</div>
									<div className="wishlist-card-price-row-new">
										<span className="wishlist-card-price-new">{formatPrice(item.price)}</span>
										{item.originalPrice && (
											<span className="wishlist-card-original-new">{formatPrice(item.originalPrice)}</span>
										)}
									</div>
									<div className="wishlist-card-actions-new">
										<button 
											className="wishlist-card-btn-new add"
											onClick={() => onAddToCart(item)}
										>Add to Cart</button>
										<button 
											className="wishlist-card-btn-new remove"
											onClick={() => onRemove(item.id)}
										>Remove</button>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default Wishlist;
