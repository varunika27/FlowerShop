import React, { useState, useEffect } from 'react';
import ExpiryNotifications from './ExpiryNotifications';
import './AdminDashboard.css';

const AdminDashboard = ({ admin, onLogout }) => {
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [expiredProductsCount, setExpiredProductsCount] = useState(0);
  const [expiringProductsCount, setExpiringProductsCount] = useState(0);
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    price: '',
    originalPrice: '',
    images: [''],
    category: 'Roses',
    description: '',
    specifications: {
      type: '',
      color: '',
      fragrance: '',
      bloomSize: '',
      stemLength: '',
      bloomTime: '',
      lifespan: '',
      careInstructions: '',
      origin: '',
      flowerCount: '',
      arrangeStyle: '',
      vaseIncluded: ''
    },
    features: [''],
    stock: '',
    expiryDate: ''
  });

  const categories = ['Roses', 'Tulips', 'Lilies', 'Orchids', 'Sunflowers', 'Carnations', 'Bouquets', 'Wedding Flowers', 'Seasonal Flowers', 'Artificial Flowers'];

  useEffect(() => {
    fetchProducts();
    
    // Check for expiring products and refresh product list every 2 minutes for real-time updates
    const interval = setInterval(() => {
      fetchProducts(); // Refresh to see if any products were automatically deleted
      console.log('🔄 Auto-refreshing admin dashboard to check for automatically deleted products');
    }, 2 * 60 * 1000); // 2 minutes

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    checkExpiringProducts();
  }, [products]);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/admin/products');
      const result = await response.json();
      if (result.success) {
        setProducts(result.products);
        
        // Log if any products were automatically deleted
        if (result.message) {
          console.log('ℹ️', result.message);
        }
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const checkExpiringProducts = () => {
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
    
    setExpiredProductsCount(expired.length);
    setExpiringProductsCount(expiring.length);
    
    // Show notifications for newly expired or expiring products
    if (expired.length > 0) {
      showExpiryNotification(expired, 'expired');
    }
    if (expiring.length > 0) {
      showExpiryNotification(expiring, 'expiring');
    }
  };

  const showExpiryNotification = (products, type) => {
    const message = type === 'expired' 
      ? `🥀 ${products.length} flower(s) have expired: ${products.map(p => p.name).join(', ')}`
      : `⚠️ ${products.length} flower(s) expiring soon: ${products.map(p => p.name).join(', ')}`;
    
    // You can replace this with a proper notification system
    if (Notification.permission === 'granted') {
      new Notification('FloralHub - Expiry Alert', {
        body: message,
        icon: '🌸'
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('FloralHub - Expiry Alert', {
            body: message,
            icon: '🌸'
          });
        }
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setNewProduct(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setNewProduct(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleArrayChange = (index, field, value) => {
    setNewProduct(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayField = (field) => {
    setNewProduct(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayField = (index, field) => {
    setNewProduct(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setNewProduct({
      name: '',
      brand: '',
      price: '',
      originalPrice: '',
      images: [''],
      category: 'Roses',
      description: '',
      specifications: {
        type: '',
        color: '',
        fragrance: '',
        bloomSize: '',
        stemLength: '',
        bloomTime: '',
        lifespan: '',
        careInstructions: '',
        origin: '',
        flowerCount: '',
        arrangeStyle: '',
        vaseIncluded: ''
      },
      features: [''],
      stock: '',
      expiryDate: ''
    });
  };

  const handleMarkAsExpired = async (productId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/admin/products/${productId}/expire`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const result = await response.json();
      if (result.success) {
        fetchProducts(); // Refresh the list
        alert('Product marked as expired');
      } else {
        alert('Error: ' + result.message);
      }
    } catch (error) {
      console.error('Error marking product as expired:', error);
      alert('Error marking product as expired');
    }
  };

  const handleDeleteExpired = async (productId) => {
    if (window.confirm('Are you sure you want to permanently delete this expired product?')) {
      try {
        const response = await fetch(`http://localhost:8000/api/admin/products/${productId}`, {
          method: 'DELETE'
        });

        const result = await response.json();
        if (result.success) {
          fetchProducts(); // Refresh the list
          alert('Expired product deleted successfully');
        } else {
          alert('Error: ' + result.message);
        }
      } catch (error) {
        console.error('Error deleting expired product:', error);
        alert('Error deleting expired product');
      }
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    
    // Validate required fields before sending
    if (!newProduct.name || !newProduct.brand || !newProduct.price || !newProduct.expiryDate) {
      alert('Please fill in all required fields: Name, Brand, Price, and Expiry Date');
      return;
    }
    
    if (!newProduct.images[0]) {
      alert('Please provide at least one product image URL');
      return;
    }
    
    try {
      console.log('Sending product data:', newProduct); // Debug log
      
      const response = await fetch('http://localhost:8000/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newProduct,
          price: Number(newProduct.price),
          originalPrice: Number(newProduct.originalPrice || newProduct.price),
          stock: Number(newProduct.stock || 0),
          addedBy: admin?.username || 'admin'
        })
      });

      const result = await response.json();
      console.log('Server response:', result); // Debug log
      
      if (result.success) {
        setProducts([result.product, ...products]);
        resetForm();
        setShowAddForm(false);
        alert('Product added successfully!');
      } else {
        alert('Error: ' + result.message);
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Network error. Please check if the backend server is running on port 8000.');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Only show admin dashboard if user has admin role
  if (admin.role !== 'admin') {
    return (
      <div className="admin-container">
        <div className="admin-header">
          <h1>Access Denied</h1>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
        <div className="admin-main">
          <p>You don't have admin privileges.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-branding">
            <h1>🌸 FloralHub Admin</h1>
            <span className="admin-tagline">Advanced Dashboard Control Center</span>
          </div>
          <div className="admin-controls">
            <div className="status-indicator">
              <span className="pulse-dot"></span>
              <span>Live System</span>
            </div>
            <div className="admin-profile">
              <div className="admin-avatar">👨‍💼</div>
              <div className="admin-info">
                <span className="admin-name">{admin?.username || 'Admin'}</span>
                <span className="admin-role">System Administrator</span>
              </div>
            </div>
            <button onClick={onLogout} className="modern-logout-btn">
              <span>🚪</span> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        {/* New Modern Dashboard Grid Layout */}
        <div className="modern-dashboard">
          {/* Top Stats Row */}
          <div className="stats-overview">
            <div className="stat-card primary-stat">
              <div className="stat-visual">
                <div className="stat-circle">
                  <span className="stat-number">{products.length}</span>
                </div>
                <div className="stat-trend">↗️ +12%</div>
              </div>
              <div className="stat-info">
                <h3>Total Products</h3>
                <p>Complete inventory count</p>
              </div>
            </div>
            
            <div className="stat-card success-stat">
              <div className="stat-visual">
                <div className="stat-circle success">
                  <span className="stat-number">{products.filter(p => p.stock > 0 && !p.isExpired).length}</span>
                </div>
                <div className="stat-trend success">↗️ +8%</div>
              </div>
              <div className="stat-info">
                <h3>In Stock</h3>
                <p>Ready for sale</p>
              </div>
            </div>
            
            <div className="stat-card warning-stat">
              <div className="stat-visual">
                <div className="stat-circle warning">
                  <span className="stat-number">{products.filter(p => 
                    !p.isExpired && 
                    new Date(p.expiryDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) &&
                    new Date(p.expiryDate) > new Date()
                  ).length}</span>
                </div>
                <div className="stat-trend warning">⚠️ Alert</div>
              </div>
              <div className="stat-info">
                <h3>Expiring Soon</h3>
                <p>Next 3 days</p>
              </div>
            </div>
            
            <div className="stat-card danger-stat">
              <div className="stat-visual">
                <div className="stat-circle danger">
                  <span className="stat-number">{products.filter(p => p.isExpired || new Date(p.expiryDate) <= new Date()).length}</span>
                </div>
                <div className="stat-trend danger">❌ Critical</div>
              </div>
              <div className="stat-info">
                <h3>Expired Items</h3>
                <p>Needs immediate action</p>
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="quick-actions-panel">
            <h3>Quick Actions</h3>
            <div className="action-grid">
              <button 
                onClick={() => setShowAddForm(!showAddForm)} 
                className="action-card add-product"
              >
                <div className="action-icon">➕</div>
                <div className="action-content">
                  <span className="action-title">{showAddForm ? 'Cancel' : 'Add Product'}</span>
                  <span className="action-desc">Create new inventory item</span>
                </div>
              </button>
              
              <button className="action-card analytics">
                <div className="action-icon">📊</div>
                <div className="action-content">
                  <span className="action-title">Analytics</span>
                  <span className="action-desc">View detailed reports</span>
                </div>
              </button>
              
              <button className="action-card notifications">
                <div className="action-icon">🔔</div>
                <div className="action-content">
                  <span className="action-title">Alerts</span>
                  <span className="action-desc">System notifications</span>
                </div>
              </button>
              
              <button className="action-card settings">
                <div className="action-icon">⚙️</div>
                <div className="action-content">
                  <span className="action-title">Settings</span>
                  <span className="action-desc">System configuration</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="product-management">
          <div className="management-header">
            <h2 className="section-title">
              <span>🛒</span> Product Management
            </h2>
          </div>
          
          <div className="management-tabs">
            <button className="tab-btn active">
              📋 All Products ({products.length})
            </button>
            <button className="tab-btn">
              ⚠️ Expiring ({products.filter(p => 
                !p.isExpired && 
                new Date(p.expiryDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) &&
                new Date(p.expiryDate) > new Date()
              ).length})
            </button>
            <button className="tab-btn">
              🥀 Expired ({products.filter(p => p.isExpired || new Date(p.expiryDate) <= new Date()).length})
            </button>
          </div>

          <div className="tab-content">
            {showAddForm && (
          <div className="add-product-form">
            <h3>Add New Product</h3>
            <form onSubmit={handleAddProduct}>
              <div className="form-section">
                <h4>Basic Information</h4>
                <div className="form-row">
                  <input
                    type="text"
                    name="name"
                    placeholder="Product Name"
                    value={newProduct.name}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="text"
                    name="brand"
                    placeholder="Brand"
                    value={newProduct.brand}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="number"
                    name="price"
                    placeholder="Selling Price"
                    value={newProduct.price}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="number"
                    name="originalPrice"
                    placeholder="Original Price"
                    value={newProduct.originalPrice}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <select
                    name="category"
                    value={newProduct.category}
                    onChange={handleInputChange}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    name="stock"
                    placeholder="Stock Quantity"
                    value={newProduct.stock}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="datetime-local"
                    name="expiryDate"
                    placeholder="Expiry Date"
                    value={newProduct.expiryDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().slice(0, 16)}
                    required
                    title="When will this flower arrangement expire?"
                  />
                  <small style={{color: '#666', fontSize: '12px', marginLeft: '10px'}}>
                    🌸 Set when these flowers will expire
                  </small>
                </div>
              </div>

              <div className="form-section">
                <h4>Product Images</h4>
                {newProduct.images.map((image, index) => (
                  <div key={index} className="array-input">
                    <input
                      type="url"
                      placeholder="Image URL"
                      value={image}
                      onChange={(e) => handleArrayChange(index, 'images', e.target.value)}
                      required
                    />
                    {newProduct.images.length > 1 && (
                      <button type="button" onClick={() => removeArrayField(index, 'images')}>
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={() => addArrayField('images')}>
                  Add Image
                </button>
              </div>

              <div className="form-section">
                <h4>Description</h4>
                <textarea
                  name="description"
                  placeholder="Product Description"
                  value={newProduct.description}
                  onChange={handleInputChange}
                  rows="4"
                  required
                />
              </div>

              <div className="form-section">
                <h4>Flower Specifications</h4>
                <div className="spec-grid">
                  <input
                    type="text"
                    name="specifications.type"
                    placeholder="Flower Type (e.g., Fresh Cut Roses)"
                    value={newProduct.specifications.type}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.color"
                    placeholder="Color (e.g., Deep Red)"
                    value={newProduct.specifications.color}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.fragrance"
                    placeholder="Fragrance (e.g., Strong Sweet Fragrance)"
                    value={newProduct.specifications.fragrance}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.bloomSize"
                    placeholder="Bloom Size (e.g., Large 4-5 inches)"
                    value={newProduct.specifications.bloomSize}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.stemLength"
                    placeholder="Stem Length (e.g., 20-22 inches)"
                    value={newProduct.specifications.stemLength}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.bloomTime"
                    placeholder="Bloom Time (e.g., Peak Bloom)"
                    value={newProduct.specifications.bloomTime}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.lifespan"
                    placeholder="Lifespan (e.g., 7-10 days with proper care)"
                    value={newProduct.specifications.lifespan}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.careInstructions"
                    placeholder="Care Instructions (e.g., Trim stems daily)"
                    value={newProduct.specifications.careInstructions}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.origin"
                    placeholder="Origin (e.g., Premium Rose Gardens)"
                    value={newProduct.specifications.origin}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.flowerCount"
                    placeholder="Flower Count (e.g., 12 stems)"
                    value={newProduct.specifications.flowerCount}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.arrangeStyle"
                    placeholder="Arrange Style (e.g., Hand-tied Bouquet)"
                    value={newProduct.specifications.arrangeStyle}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="specifications.vaseIncluded"
                    placeholder="Vase Included (Yes/No)"
                    value={newProduct.specifications.vaseIncluded}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-section">
                <h4>Key Features</h4>
                {newProduct.features.map((feature, index) => (
                  <div key={index} className="array-input">
                    <input
                      type="text"
                      placeholder="Feature"
                      value={feature}
                      onChange={(e) => handleArrayChange(index, 'features', e.target.value)}
                    />
                    {newProduct.features.length > 1 && (
                      <button type="button" onClick={() => removeArrayField(index, 'features')}>
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={() => addArrayField('features')}>
                  Add Feature
                </button>
              </div>

              <button type="submit" className="submit-btn">Add Product</button>
            </form>
          </div>
        )}

        <div className="products-history">
          <h2>Product History ({products.length} products)</h2>
          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Name</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Expiry Date</th>
                  <th>Added Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="10" style={{ textAlign: 'center', padding: '40px' }}>
                      No products added yet. Click "Add New Product" to get started.
                    </td>
                  </tr>
                ) : (
                  products.map(product => (
                    <tr key={product._id}>
                      <td>
                        <img 
                          src={product.images?.[0] || 'https://via.placeholder.com/50x50?text=No+Image'} 
                          alt={product.name} 
                          className="product-thumb" 
                        />
                      </td>
                      <td>
                        <div className="product-name-cell">
                          <strong>{product.name}</strong>
                          <small>{product.description?.substring(0, 50)}...</small>
                        </div>
                      </td>
                      <td>{product.brand}</td>
                      <td>
                        <span className="category-badge">{product.category}</span>
                      </td>
                      <td>
                        <div className="price-cell">
                          <strong>{formatPrice(product.price)}</strong>
                          {product.originalPrice && (
                            <small className="original-price">
                              {formatPrice(product.originalPrice)}
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`stock-badge ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                          {product.stock > 0 ? `${product.stock} units` : 'Out of Stock'}
                        </span>
                      </td>
                      <td>
                        <div className="expiry-cell">
                          <span className={`expiry-badge ${
                            product.isExpired ? 'expired' : 
                            new Date(product.expiryDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) ? 'expiring-soon' : 
                            'fresh'
                          }`}>
                            {product.expiryDate ? new Date(product.expiryDate).toLocaleDateString('en-IN') : 'No expiry set'}
                          </span>
                          {product.isExpired && <small style={{color: '#dc2626'}}>❌ Expired</small>}
                          {!product.isExpired && new Date(product.expiryDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) && 
                            <small style={{color: '#f59e0b'}}>⚠️ Expires soon</small>
                          }
                        </div>
                      </td>
                      <td>
                        {new Date(product.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <span className={`status-badge ${
                          product.isExpired ? 'expired' : 
                          product.stock > 0 ? 'active' : 'inactive'
                        }`}>
                          {product.isExpired ? 'Expired' : product.stock > 0 ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          {!product.isExpired && (
                            <button 
                              onClick={() => handleMarkAsExpired(product._id)}
                              className="action-btn expire-btn"
                              title="Mark as expired"
                            >
                              🥀 Expire
                            </button>
                          )}
                          {product.isExpired && (
                            <button 
                              onClick={() => handleDeleteExpired(product._id)}
                              className="action-btn delete-btn"
                              title="Delete expired product"
                            >
                              🗑️ Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
          </div>
        </div>
      </main>
      
      <ExpiryNotifications products={products} />
    </div>
  );
};

export default AdminDashboard;


