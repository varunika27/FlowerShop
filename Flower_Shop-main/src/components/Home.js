import React, { useState, useEffect } from 'react';
import Cart from './Cart';
import ProductDetailsModal from './ProductDetailsModal';
import FiltersModal from './FiltersModal';
import CartModal from './CartModal';
import CompareModal from './CompareModal';
import FlowerCareTips from './FlowerCareTips';
import AdminDashboard from './AdminDashboard';
import WishlistModal from './WishlistModal';
import './Home.css';

const Home = ({ user, onLogout }) => {
  // Wishlist state for new implementation
  const [wishlist, setWishlist] = useState([]);
  const [showWishlist, setShowWishlist] = useState(false);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showCareTips, setShowCareTips] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    brand: '',
    rating: ''
  });

  const categories = ['All', 'Roses', 'Tulips', 'Lilies', 'Orchids', 'Sunflowers', 'Carnations', 'Bouquets', 'Wedding Flowers', 'Seasonal Flowers', 'Artificial Flowers'];

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, filters]);

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const loadUserData = async () => {
    try {
      const headers = getAuthHeaders();
      
      // Load cart
      const cartResponse = await fetch('http://localhost:8000/api/user/cart', { headers });
      if (cartResponse.ok) {
        const cartResult = await cartResponse.json();
        if (cartResult.success) {
          const cartItems = cartResult.cart.map(item => ({
            ...item.productId,
            _id: item.productId._id,
            quantity: item.quantity
          }));
          setCart(cartItems);
        }
      }

  // Wishlist loading removed for fresh start

      // Load compare list
      const compareResponse = await fetch('http://localhost:8000/api/user/compare', { headers });
      if (compareResponse.ok) {
        const compareResult = await compareResponse.json();
        if (compareResult.success) {
          const compareItems = compareResult.compare.map(item => ({
            ...item.productId,
            _id: item.productId._id
          }));
          setCompareList(compareItems);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.inStock) params.append('inStock', 'true');
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`http://localhost:8000/api/products?${params}`);
      const result = await response.json();
      if (result.success) {
        // Filter out expired products on the frontend as well (for immediate effect)
        const now = new Date();
        const activeProducts = result.products.filter(product => {
          if (!product.expiryDate) return true; // Keep products without expiry date
          return new Date(product.expiryDate) > now; // Only keep non-expired products
        });
        
        // Ensure each product has required fields
        const productsWithDefaults = activeProducts.map(product => ({
          ...product,
          rating: product.rating || 4.5,
          discount: product.discount || 0,
          originalPrice: product.originalPrice || null,
          isNew: product.isNew || false
        }));
        setProducts(productsWithDefaults);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Set some default products if fetch fails
      setProducts([]);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesPrice = (!filters.minPrice || product.price >= filters.minPrice) &&
                        (!filters.maxPrice || product.price <= filters.maxPrice);
    const matchesBrand = !filters.brand || 
                        product.brand.toLowerCase().includes(filters.brand.toLowerCase());
    const matchesRating = !filters.rating || product.rating >= filters.rating;
    
    return matchesSearch && matchesCategory && matchesPrice && matchesBrand && matchesRating;
  });

  const addToWishlist = (product) => {
    console.log('Adding to wishlist:', product);
    if (!wishlist.some(item => item._id === product._id)) {
      setWishlist([...wishlist, product]);
    }
    setShowWishlist(true);
  };

  const removeFromWishlist = (productId) => {
    setWishlist(wishlist.filter(item => item._id !== productId));
  };

  const addToCart = async (product) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch('http://localhost:8000/api/user/cart', {
        method: 'POST',
        headers,
        body: JSON.stringify({ productId: product._id, quantity: 1 })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const cartItems = result.cart.map(item => ({
            ...item.productId,
            _id: item.productId._id,
            quantity: item.quantity
          }));
          setCart(cartItems);
          alert(`${product.name} added to cart!`);
        }
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    }
  };


  const addToCompare = async (product) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch('http://localhost:8000/api/user/compare', {
        method: 'POST',
        headers,
        body: JSON.stringify({ productId: product._id })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const compareItems = result.compare.map(item => ({
            ...item.productId,
            _id: item.productId._id
          }));
          setCompareList(compareItems);
          alert(`${product.name} added to compare!`);
        }
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to add to compare');
      }
    } catch (error) {
      console.error('Error adding to compare:', error);
      alert('Failed to add to compare');
    }
  };

  const viewProductDetails = async (productId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/products/${productId}`);
      const result = await response.json();
      if (result.success) {
        setSelectedProduct(result.product);
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
    }
  };


  const updateCartQuantity = async (productId, quantity) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch(`http://localhost:8000/api/user/cart/${productId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ quantity })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const cartItems = result.cart.map(item => ({
            ...item.productId,
            _id: item.productId._id,
            quantity: item.quantity
          }));
          setCart(cartItems);
        }
      }
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch(`http://localhost:8000/api/user/cart/${productId}`, {
        method: 'DELETE',
        headers
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const cartItems = result.cart.map(item => ({
            ...item.productId,
            _id: item.productId._id,
            quantity: item.quantity
          }));
          setCart(cartItems);
        }
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const removeFromCompare = async (productId) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch(`http://localhost:8000/api/user/compare/${productId}`, {
        method: 'DELETE',
        headers
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const compareItems = result.compare.map(item => ({
            ...item.productId,
            _id: item.productId._id
          }));
          setCompareList(compareItems);
        }
      }
    } catch (error) {
      console.error('Error removing from compare:', error);
    }
  };

  const closeWishlist = () => {
    setShowWishlist(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Check if user exists and has admin role
  if (user?.role === 'admin') {
    return <AdminDashboard admin={user} onLogout={onLogout} />;
  }

  // If user doesn't exist, return null or redirect to login
  if (!user) {
    return null;
  }

  return (
    <div className="home-container">
      <header className="header">
        <div className="header-top">
          <div className="header-content">
            <a href="#" className="logo">FloralHub</a>
            <div className="search-section">
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="Search flowers, bouquets, arrangements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <button className="search-button">🔍</button>
              </div>
            </div>
            <div className="user-section">
              <div className="user-greeting">
                <div className="hello">Hello</div>
                <div className="name">{user.firstName}</div>
              </div>
              <div className="header-actions">
                <button onClick={() => setShowWishlist(true)} className="header-btn">
                  <div className="icon">♡</div>
                  <div className="text">Wishlist ({wishlist.length})</div>
                </button>
                <button onClick={() => setShowCart(true)} className="header-btn">
                  <div className="icon">🛒</div>
                  <div className="text">Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})</div>
                </button>
                <button onClick={() => setShowCompare(true)} className="header-btn">
                  <div className="icon">⚖</div>
                  <div className="text">Compare ({compareList.length})</div>
                </button>
                <button onClick={() => setShowCareTips(true)} className="header-btn">
                  <div className="icon">🌿</div>
                  <div className="text">Care Tips</div>
                </button>
                <button onClick={onLogout} className="logout-btn">Logout</button>
              </div>
            </div>
          </div>
        </div>
        <div className="header-bottom">
          <div className="header-bottom-content">
            <div className="category-menu" onClick={() => setShowFilters(true)}>
              🌿 All Categories & Filters
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <aside className="sidebar">
          <div className="sidebar-section">
            <h3>Categories</h3>
            <ul className="category-list">
              {categories.map(category => (
                <li
                  key={category}
                  className={selectedCategory === category ? 'active' : ''}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="sidebar-section">
            <h3>Price Range</h3>
            <div className="price-filter">
              <input 
                type="number" 
                placeholder="Min" 
                className="price-input"
                value={filters.minPrice}
                onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
              />
              <span>to</span>
              <input 
                type="number" 
                placeholder="Max" 
                className="price-input"
                value={filters.maxPrice}
                onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
              />
              <button className="price-go-btn">Go</button>
            </div>
          </div>
          
          <div className="sidebar-section">
            <h3>Brand</h3>
            <input 
              type="text" 
              placeholder="Any brand"
              className="price-input"
              value={filters.brand}
              onChange={(e) => setFilters({...filters, brand: e.target.value})}
            />
          </div>
        </aside>

        <section className="products-section">
          <div className="products-header">
            <h2>Results for "{selectedCategory === 'All' ? 'All Flowers' : selectedCategory}"</h2>
            <div className="results-count">
              {filteredProducts.length} results
            </div>
            <div className="sort-section">
              <span>Sort by:</span>
              <select className="sort-dropdown">
                <option>Featured</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Customer Reviews</option>
                <option>Newest Arrivals</option>
              </select>
            </div>
          </div>
          
          <div className="products-grid">
            {filteredProducts.map(product => (
              <div key={product._id} className="product-card" onClick={() => viewProductDetails(product._id)}>
                <div className="product-image-container">
                  {product.discount && (
                    <div className="discount-badge">-{product.discount}%</div>
                  )}
                  <div className="sponsored-badge">Sponsored</div>
                  <img 
                    src={product.images?.[0] || product.image || 'https://via.placeholder.com/300x300?text=No+Image'} 
                    alt={product.name} 
                    className="product-image"
                  />
                </div>
                <div className="product-info">
                  <div className="product-brand">{product.brand || 'FloralHub'}</div>
                  <div className="product-name">{product.name}</div>
                  
                  <div className="rating">
                    <span className="stars">
                      {'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5 - Math.floor(product.rating))}
                    </span>
                    <span className="rating-count">({product.rating || '4.5'})</span>
                  </div>
                  
                  <div className="price-section">
                    <div className="price-container">
                      <span className="price-symbol">₹</span>
                      <span className="current-price">{Math.floor(product.price)}</span>
                      <span className="price-fraction">{String(product.price).split('.')[1] || '00'}</span>
                      {product.originalPrice && (
                        <span className="original-price">₹{product.originalPrice}</span>
                      )}
                    </div>
                    {product.originalPrice && (
                      <div className="save-amount">Save ₹{product.originalPrice - product.price}</div>
                    )}
                  </div>
                  
                  <div className="delivery-info">
                    <div>FREE delivery <span className="delivery-date">Tomorrow, {new Date(Date.now() + 86400000).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}</span></div>
                    <div className="free-delivery">Or fastest delivery Today</div>
                  </div>
                  
                  <div className="product-actions">
                    <button onClick={(e) => {e.stopPropagation(); addToCart(product);}} className="add-to-cart-btn">
                      Add to cart
                    </button>
                    <button onClick={(e) => {e.stopPropagation(); addToWishlist(product);}} className="wishlist-btn">
                      ♡
                    </button>
                    <button onClick={(e) => {e.stopPropagation(); addToCompare(product);}} className="compare-btn">
                      ⚖
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetailsModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
          // onAddToWishlist removed for fresh start
          onAddToCompare={addToCompare}
        />
      )}

      {/* Filters Modal */}
      {showFilters && (
        <FiltersModal 
          filters={filters}
          setFilters={setFilters}
          onClose={() => setShowFilters(false)}
          products={products}
        />
      )}

      {/* Cart Modal */}
      {showCart && (
        <CartModal 
          cart={cart}
          setCart={setCart}
          onClose={() => setShowCart(false)}
          updateCartQuantity={updateCartQuantity}
          removeFromCart={removeFromCart}
        />
      )}

      {/* Compare Modal */}
      {showCompare && (
        <CompareModal 
          compareList={compareList}
          setCompareList={setCompareList}
          onClose={() => setShowCompare(false)}
          onAddToCart={addToCart}
          removeFromCompare={removeFromCompare}
        />
      )}

      {/* Wishlist Modal (new) */}
      {showWishlist && (
        <WishlistModal
          wishlist={wishlist}
          onClose={() => setShowWishlist(false)}
          onRemove={removeFromWishlist}
          onAddToCart={addToCart}
        />
      )}

      {/* Flower Care Tips Modal */}
      {showCareTips && (
        <FlowerCareTips 
          isOpen={showCareTips}
          onClose={() => setShowCareTips(false)}
        />
      )}
    </div>
  );
};

export default Home;
