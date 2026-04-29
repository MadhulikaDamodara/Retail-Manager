import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiShoppingCart, FiClock, FiCheck, FiTruck } from 'react-icons/fi';

const Restock = () => {
  const [catalog, setCatalog] = useState([]);
  const [cart, setCart] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('CATALOG'); // CATALOG or REQUESTS

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catRes, reqRes] = await Promise.all([
        axios.get('/buyer/catalog'),
        axios.get('/buyer/restock-requests')
      ]);
      setCatalog(catRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.product_id === product._id);
    if (existing) {
      setCart(cart.map(item => item.product_id === product._id ? { ...item, quantity: item.quantity + 10 } : item));
    } else {
      setCart([...cart, { 
        product_id: product._id, 
        name: product.name, 
        supplier_id: product.sellerId._id,
        supplierName: product.sellerId.shopName || product.sellerId.name,
        price_at_request: product.baseWholesalePrice, 
        quantity: 10
      }]);
    }
  };

  const placeRequest = async () => {
    if (cart.length === 0) return;
    
    // Group cart items by supplier
    const requestsBySupplier = cart.reduce((acc, item) => {
      if (!acc[item.supplier_id]) {
        acc[item.supplier_id] = { products: [], total_amount: 0 };
      }
      acc[item.supplier_id].products.push(item);
      acc[item.supplier_id].total_amount += (item.quantity * item.price_at_request);
      return acc;
    }, {});

    try {
      for (const supplier_id in requestsBySupplier) {
        await axios.post('/buyer/restock-requests', {
          supplier_id,
          products: requestsBySupplier[supplier_id].products,
          total_amount: requestsBySupplier[supplier_id].total_amount
        });
      }
      setCart([]);
      fetchData();
      setActiveTab('REQUESTS');
      alert("Restock requests submitted to suppliers successfully!");
    } catch (err) {
      console.error(err);
      alert("Error submitting request");
    }
  };

  return (
    <div className="restock-view">
      <div className="view-header" style={{ marginBottom: '1rem' }}>
        <h1><FiShoppingCart /> Smart Restock System</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className={activeTab === 'CATALOG' ? 'primary-btn' : 'secondary-btn'} onClick={() => setActiveTab('CATALOG')}>Catalog & Order</button>
          <button className={activeTab === 'REQUESTS' ? 'primary-btn' : 'secondary-btn'} onClick={() => setActiveTab('REQUESTS')}>My Requests</button>
        </div>
      </div>

      {activeTab === 'CATALOG' && (
        <div className="pos-container" style={{ marginTop: 0 }}>
          <div className="pos-products">
            <h2>Global Supplier Catalog</h2>
            <div className="product-grid" style={{ marginTop: '1rem' }}>
              {catalog.map(p => (
                <div key={p._id} className="product-card" onClick={() => addToCart(p)}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📦</div>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{p.name}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0 0 0.5rem 0' }}>
                    Supplier: {p.sellerId?.shopName || p.sellerId?.name}
                  </p>
                  <p style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>₹{p.baseWholesalePrice}/unit</p>
                  <p style={{ fontSize: '0.8rem' }}>Stock: {p.stockQuantity}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="pos-cart">
            <h2>Draft Request</h2>
            <div className="cart-items" style={{ marginTop: '1rem' }}>
              {cart.map((item, idx) => (
                <div key={idx} className="cart-item">
                  <div>
                    <h4>{item.name}</h4>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>from {item.supplierName}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div>{item.quantity} x ₹{item.price_at_request}</div>
                    <div style={{ fontWeight: 'bold' }}>₹{(item.quantity * item.price_at_request).toFixed(2)}</div>
                  </div>
                </div>
              ))}
              {cart.length === 0 && <div style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>Cart is empty</div>}
            </div>
            
            <div className="cart-summary">
              <div className="summary-row total">
                <span>Total Value</span>
                <span>₹{cart.reduce((sum, item) => sum + (item.quantity * item.price_at_request), 0).toFixed(2)}</span>
              </div>
              <button className="pos-btn" onClick={placeRequest} disabled={cart.length === 0}>
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'REQUESTS' && (
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Supplier</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Expected Delivery</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(r => (
              <tr key={r._id}>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>{r.supplier_id?.shopName || r.supplier_id?.name || 'Unknown'}</td>
                <td>₹{r.total_amount}</td>
                <td>
                  <span className={`status-badge status-${r.status.toLowerCase()}`}>
                    {r.status === 'PENDING' && <FiClock />}
                    {r.status === 'ACCEPTED' && <FiCheck />}
                    {r.status === 'DELIVERED' && <FiTruck />}
                    {' '}{r.status}
                  </span>
                </td>
                <td>{r.expectedDeliveryDate ? new Date(r.expectedDeliveryDate).toLocaleDateString() : 'Awaiting confirmation'}</td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No restock requests found.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Restock;
