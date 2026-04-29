import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiSearch, FiBell } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Discovery = ({ cart, setCart }) => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(false);

  const categories = ['All', 'Fresh Produce', 'Dairy & Bakery', 'Snacks & Beverages', 'Groceries', 'Kitchen Essentials', 'Cleaning Supplies', 'Safety and Utility', 'Comfort and Furnishings', 'Pooja Items', 'Bathroom Essentials'];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async (searchQuery = searchTerm, catQuery = category) => {
    setIsLoading(true);
    try {
      const res = await axios.get(`/customer/products?search=${searchQuery}&category=${catQuery}`);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(searchTerm, category);
  };

  const notifyMe = async (productId) => {
    try {
      await axios.post('/customer/notify', { product_id: productId });
      alert("You're on the list! We'll notify you when it's back in stock.");
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.shopProductId === product._id);
    if (existing) {
      if (existing.quantity >= product.stockQuantity) return alert('Cannot exceed available stock!');
      setCart(cart.map(item => item.shopProductId === product._id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { 
        shopProductId: product._id, 
        name: product.name, 
        price: product.sellingPrice, 
        quantity: 1,
        storeId: product.shopId._id,
        shopName: product.shopId.shopName || product.shopId.name
      }]);
    }
  };

  const userPincode = user?.pincode;
  const userCity = user?.city;

  const localProducts = products.filter(p => p.shopId?.pincode === userPincode);
  const cityProducts = products.filter(p => p.shopId?.pincode !== userPincode && p.shopId?.city === userCity);
  const otherProducts = products.filter(p => p.shopId?.city !== userCity);

  const renderSection = (title, items) => {
    if (items.length === 0) return null;
    return (
      <div style={{ width: '100%' }}>
        <h2 style={{ marginBottom: '1rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem', color: 'var(--text-primary)' }}>{title}</h2>
        <div className="customer-grid" style={{ marginTop: 0 }}>
          {items.map(p => {
            const isOutOfStock = p.stockQuantity <= 0;
            const inCart = cart.find(c => c.shopProductId === p._id);
            return (
              <div key={p._id} className="store-card" style={{ position: 'relative' }}>
                <div className="store-card-img" style={{ padding: 0, overflow: 'hidden' }}>
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px 12px 0 0' }} /> : '🛒'}
                </div>
                <div className="store-card-body">
                  <div className={`stock-status ${isOutOfStock ? 'out-of-stock' : 'in-stock'}`}>
                    {isOutOfStock ? (
                      p.expectedRestockDate 
                        ? `Expected Restock: ${new Date(p.expectedRestockDate).toLocaleDateString()}` 
                        : 'Out of Stock'
                    ) : `In Stock: ${p.stockQuantity}`}
                  </div>
                  
                  <h3 className="store-card-title">{p.name}</h3>
                  <div className="store-card-meta">Available at: {p.shopId?.shopName || p.shopId?.name}</div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                      ₹{p.sellingPrice.toFixed(2)}
                    </span>
                    
                    {isOutOfStock ? (
                      <button 
                        onClick={() => notifyMe(p._id)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        <FiBell /> Notify Me
                      </button>
                    ) : (
                      <button 
                        className="primary-btn" 
                        style={{ width: 'auto', padding: '0.5rem 1.5rem' }}
                        onClick={() => addToCart(p)}
                      >
                        {inCart ? `Added (${inCart.quantity})` : 'Reserve'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="search-section">
        <h1>Discover Local Products</h1>
        <form className="search-bar" onSubmit={handleSearch}>
          <input 
            type="text" 
            placeholder="Search for groceries, electronics, clothing..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="primary-btn" style={{ width: 'auto' }}>
            <FiSearch style={{ fontSize: '1.2rem' }} />
          </button>
        </form>
        <div style={{ display: 'flex', gap: '10px', marginTop: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem', scrollbarWidth: 'none' }}>
          {categories.map(cat => (
            <button 
              key={cat} 
              onClick={() => { setCategory(cat); fetchProducts(searchTerm, cat); }}
              type="button"
              style={{ 
                padding: '0.5rem 1.2rem', 
                borderRadius: '20px', 
                border: category === cat ? 'none' : '1px solid var(--border-color)', 
                background: category === cat ? 'var(--accent-color)' : 'var(--bg-secondary)', 
                color: category === cat ? '#fff' : 'var(--text-primary)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading products...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {renderSection('📍 Available in your area', localProducts)}
          {renderSection('🏙️ Available in your city', cityProducts)}
          {renderSection('🌍 Available elsewhere', otherProducts)}
        </div>
      )}
      
      {!isLoading && products.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '3rem' }}>
          No products found. Try a different search term.
        </div>
      )}
    </div>
  );
};

export default Discovery;
