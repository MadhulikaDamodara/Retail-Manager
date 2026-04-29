import { useState } from 'react';
import axios from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { FiTrash2 } from 'react-icons/fi';

const Checkout = ({ cart, setCart }) => {
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const calculateTotal = () => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    try {
      await axios.post('/customer/checkout', {
        cartItems: cart,
        paymentMethod
      });
      alert('Orders placed successfully! The respective shops have been notified.');
      setCart([]);
      navigate('/customer/discovery');
    } catch (err) {
      alert(err.response?.data?.message || 'Error placing order');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      <h2>Checkout</h2>
      
      {cart.length === 0 ? (
        <p>Your cart is empty. <button onClick={() => navigate('/customer/discovery')} className="primary-btn" style={{ marginLeft: '1rem' }}>Go Shopping</button></p>
      ) : (
        <>
          <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem' }}>
            {cart.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <h4>{item.name}</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Sold by: {item.shopName}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span>{item.quantity} x ₹{item.price}</span>
                  <strong style={{ minWidth: '80px', textAlign: 'right' }}>₹{item.price * item.quantity}</strong>
                  <button onClick={() => removeFromCart(idx)} style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer' }}>
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', fontSize: '1.2rem' }}>
              <strong>Total: ₹{calculateTotal().toFixed(2)}</strong>
            </div>
          </div>

          <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem' }}>
            <h3>Payment Method</h3>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ marginTop: '1rem', width: '100%', padding: '0.8rem' }}>
              <option value="CASH_ON_DELIVERY">Cash on Delivery</option>
              <option value="CARD">Credit / Debit Card</option>
              <option value="UPI">UPI</option>
            </select>
          </div>

          <button onClick={handleCheckout} disabled={isProcessing} className="primary-btn" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
            {isProcessing ? 'Processing...' : 'Place Order'}
          </button>
        </>
      )}
    </div>
  );
};

export default Checkout;
