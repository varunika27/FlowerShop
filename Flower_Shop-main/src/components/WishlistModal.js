import React from 'react';
import './WishlistModal.css';

const WishlistModal = ({ wishlist, onClose, onRemove, onAddToCart }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="wishlist-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>My Wishlist ({wishlist.length})</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-content">
          {wishlist.length === 0 ? (
            <div className="empty-wishlist">
              <div className="empty-icon">♡</div>
              <h4>Your wishlist is empty</h4>
              <p>Save your favorite items to buy them later!</p>
            </div>
          ) : (
            <div className="wishlist-items">
              {wishlist.map(product => (
                <div key={product._id} className="wishlist-item">
                  <img src={product.images?.[0] || product.image || 'https://via.placeholder.com/100x100?text=No+Image'} alt={product.name} />
                  <div className="item-details">
                    <h4>{product.name}</h4>
                    <p className="item-price">₹{Math.floor(product.price)}</p>
                    <p className="item-category">{product.category}</p>
                  </div>
                  <div className="item-actions">
                    <button onClick={() => onAddToCart(product)} className="add-to-cart-small">Add to Cart</button>
                    <button onClick={() => onRemove(product._id)} className="remove-btn">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WishlistModal;
