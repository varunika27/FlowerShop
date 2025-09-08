import React, { useState } from 'react';
import './ProductDetailsModal.css';

const ProductDetailsModal = ({ product, onClose, onAddToCart, onAddToWishlist, onAddToCompare }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="product-details-modal" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="close-btn">×</button>
        <div className="product-details-content">
          <div className="product-details-grid">
            {/* Image Section */}
            <div className="product-image-section">
              <img
                className="product-main-image"
                src={product.images?.[selectedImageIndex] || product.images?.[0] || 'https://via.placeholder.com/400x400?text=No+Image'}
                alt={product.name}
              />
              {product.images && product.images.length > 1 && (
                <div className="product-thumbnails">
                  {product.images.map((image, idx) => (
                    <img
                      key={idx}
                      src={image}
                      alt={`${product.name} ${idx + 1}`}
                      className={`thumbnail${selectedImageIndex === idx ? ' active' : ''}`}
                      onClick={() => setSelectedImageIndex(idx)}
                    />
                  ))}
                </div>
              )}
            </div>
            {/* Info Section */}
            <div className="product-info-section">
              <h2>{product.name}</h2>
              <div className="product-brand-details">
                Brand: {product.brand} | {product.category}
              </div>
              <div className="product-price-section">
                <span className="price-current">{formatPrice(product.price)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="price-original">{formatPrice(product.originalPrice)}</span>
                    <span className="discount-percentage">
                      {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                    </span>
                  </>
                )}
              </div>
              <div className="product-rating-section">
                <div className="rating-stars">
                  <span>{'★'.repeat(Math.floor(product.rating || 4.5))}</span>
                  <span>{'☆'.repeat(5 - Math.floor(product.rating || 4.5))}</span>
                </div>
                <span className="rating-count">({product.rating || 4.5}/5)</span>
              </div>
              <div className="product-description">
                <h4>Description</h4>
                <p>{product.description}</p>
              </div>
              {product.features && product.features.length > 0 && (
                <div className="product-features">
                  <h4>Key Features</h4>
                  <ul>
                    {product.features.map((feature, idx) => feature && <li key={idx}>{feature}</li>)}
                  </ul>
                </div>
              )}
              {product.specifications && (
                <div className="product-specifications">
                  <h4>Specifications</h4>
                  <ul className="specs-list">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      value && (
                        <li key={key}>
                          <span className="spec-label">{key.charAt(0).toUpperCase() + key.slice(1)}:</span>
                          <span>{value}</span>
                        </li>
                      )
                    ))}
                  </ul>
                </div>
              )}
              <div className="product-actions-section">
                <button
                  onClick={() => onAddToCart(product)}
                  className="btn-add-to-cart"
                  disabled={product.stock <= 0}
                >
                  Add to Cart
                </button>
                <button onClick={() => onAddToWishlist(product)} className="btn-add-to-wishlist">
                  Wishlist
                </button>
                <button onClick={() => onAddToCompare(product)} className="btn-add-to-compare">
                  Compare
                </button>
              </div>
              <div className={`stock-info ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsModal;
