import React, { useState, useEffect } from 'react';
import './ExpiryNotifications.css';

const ExpiryNotifications = ({ products }) => {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    checkExpiryNotifications();
  }, [products]);

  const checkExpiryNotifications = () => {
    const now = new Date();
    const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    
    const expired = products.filter(p => 
      new Date(p.expiryDate) <= now && !p.isExpired
    );
    
    const expiring = products.filter(p => 
      new Date(p.expiryDate) <= threeDaysFromNow && 
      new Date(p.expiryDate) > now &&
      !p.isExpired
    );
    
    const newNotifications = [];
    
    if (expired.length > 0) {
      newNotifications.push({
        id: 'expired',
        type: 'error',
        title: '🥀 Products Expired',
        message: `${expired.length} flower(s) have expired and need immediate attention`,
        products: expired,
        timestamp: new Date()
      });
    }
    
    if (expiring.length > 0) {
      newNotifications.push({
        id: 'expiring',
        type: 'warning',
        title: '⚠️ Products Expiring Soon',
        message: `${expiring.length} flower(s) will expire within 3 days`,
        products: expiring,
        timestamp: new Date()
      });
    }
    
    setNotifications(newNotifications);
    setShowNotifications(newNotifications.length > 0);
  };

  const dismissNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (notifications.length <= 1) {
      setShowNotifications(false);
    }
  };

  const formatTimeAgo = (date) => {
    const minutes = Math.floor((new Date() - date) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  if (!showNotifications || notifications.length === 0) return null;

  return (
    <div className="expiry-notifications">
      <div className="notifications-header">
        <h3>🌸 Flower Expiry Alerts</h3>
        <button 
          onClick={() => setShowNotifications(false)}
          className="close-notifications"
        >
          ×
        </button>
      </div>
      
      <div className="notifications-list">
        {notifications.map(notification => (
          <div 
            key={notification.id} 
            className={`notification ${notification.type}`}
          >
            <div className="notification-header">
              <h4>{notification.title}</h4>
              <span className="notification-time">
                {formatTimeAgo(notification.timestamp)}
              </span>
              <button 
                onClick={() => dismissNotification(notification.id)}
                className="dismiss-btn"
              >
                ×
              </button>
            </div>
            
            <p className="notification-message">{notification.message}</p>
            
            <div className="notification-products">
              {notification.products.slice(0, 3).map(product => (
                <div key={product._id} className="notification-product">
                  <img 
                    src={product.images?.[0] || 'https://via.placeholder.com/40x40'} 
                    alt={product.name}
                  />
                  <div className="product-info">
                    <span className="product-name">{product.name}</span>
                    <span className="product-expiry">
                      Expires: {new Date(product.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
              {notification.products.length > 3 && (
                <div className="more-products">
                  +{notification.products.length - 3} more products
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExpiryNotifications;
