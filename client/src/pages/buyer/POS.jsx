import { useState, useEffect } from 'react';
import axios from '../../api/axios';

const POS = () => {
  const [inventory, setInventory] = useState([]);
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('CASH');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await axios.get('/buyer/inventory');
      setInventory(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product) => {
    if (product.stockQuantity <= 0) return alert('Out of stock!');

    const existing = cart.find(item => item.shopProductId === product._id);
    if (existing) {
      if (existing.quantity >= product.stockQuantity) return alert('Cannot exceed available stock!');
      setCart(cart.map(item => item.shopProductId === product._id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { 
        shopProductId: product._id, 
        name: product.name, 
        price: product.sellingPrice, 
        quantity: 1 
      }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.shopProductId !== id));
  };

  const calculateSubtotal = () => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const calculateGST = () => calculateSubtotal() * 0.18;
  const calculateTotal = () => calculateSubtotal() + calculateGST();

  const checkout = async () => {
    if (cart.length === 0) return;
    
    try {
      await axios.post('/buyer/invoices', {
        items: cart,
        paymentMethod
      });
      setCart([]);
      fetchInventory(); // refresh stock
      alert('Bill generated successfully!');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error generating bill');
    }
  };

  return (
    <div className="pos-container">
      {/* Products Grid */}
      <div className="pos-products">
        <div className="pos-search">
          <input type="text" placeholder="Search inventory..." />
        </div>
        <div className="product-grid">
          {inventory.map(p => (
            <div 
              key={p._id} 
              className="product-card" 
              onClick={() => addToCart(p)}
              style={{ opacity: p.stockQuantity === 0 ? 0.5 : 1 }}
            >
              <h4 style={{ margin: '0 0 0.5rem 0' }}>{p.name}</h4>
              <p style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>₹{p.sellingPrice.toFixed(2)}</p>
              <p style={{ fontSize: '0.8rem', color: p.stockQuantity <= p.lowStockThreshold ? '#ef4444' : 'var(--text-secondary)' }}>
                Stock: {p.stockQuantity}
              </p>
            </div>
          ))}
          {inventory.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No items in inventory. Go to Smart Restock.</p>}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="pos-cart">
        <h2 style={{ marginBottom: '1rem' }}>Current Bill</h2>
        
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.shopProductId} className="cart-item">
              <div>
                <h4>{item.name}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => removeFromCart(item.shopProductId)}>Remove</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div>{item.quantity} x ₹{item.price.toFixed(2)}</div>
                <div style={{ fontWeight: 'bold' }}>₹{(item.quantity * item.price).toFixed(2)}</div>
              </div>
            </div>
          ))}
          {cart.length === 0 && <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>Cart is empty</p>}
        </div>

        <div className="cart-summary">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{calculateSubtotal().toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>GST (18%)</span>
            <span>₹{calculateGST().toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{calculateTotal().toFixed(2)}</span>
          </div>
          
          <div style={{ marginTop: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Payment Method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="CASH">Cash</option>
              <option value="CARD">Card</option>
              <option value="UPI">UPI / Digital</option>
            </select>
          </div>

          <button className="pos-btn" onClick={checkout} disabled={cart.length === 0}>
            Generate Bill
          </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
