import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Discovery from './Discovery';
import Offers from './Offers';
import Checkout from './Checkout';
import { useState } from 'react';
import './Customer.css';
import { FiSearch, FiGift, FiUser, FiLogOut, FiShoppingCart } from 'react-icons/fi';

const CustomerDashboard = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [cart, setCart] = useState([]);

  const isActive = (path) => {
    return location.pathname.includes(path) ? 'active' : '';
  };

  return (
    <div className="customer-layout">
      {/* Top Navigation */}
      <nav className="customer-nav">
        <div className="brand">SmartRetail</div>
        
        <div className="nav-links">
          <Link to="/customer/discovery" className={`nav-link ${isActive('discovery') ? 'active' : ''}`}>
            <FiSearch /> Discover
          </Link>
          <Link to="/customer/offers" className={`nav-link ${isActive('offers') ? 'active' : ''}`}>
            <FiGift /> Smart Offers
          </Link>
          <Link to="/customer/checkout" className={`nav-link ${isActive('checkout') ? 'active' : ''}`}>
            <FiShoppingCart /> Cart {cart.length > 0 && <span style={{ background: 'var(--accent-color)', color: 'white', borderRadius: '50%', padding: '2px 8px', fontSize: '0.8rem', marginLeft: '4px' }}>{cart.length}</span>}
          </Link>
        </div>

        <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <FiUser /> {user?.name || 'Customer'}
          </div>
          <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiLogOut /> Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="customer-content">
        <Routes>
          <Route path="/" element={<Discovery cart={cart} setCart={setCart} />} />
          <Route path="discovery" element={<Discovery cart={cart} setCart={setCart} />} />
          <Route path="offers" element={<Offers />} />
          <Route path="checkout" element={<Checkout cart={cart} setCart={setCart} />} />
        </Routes>
      </main>
    </div>
  );
};

export default CustomerDashboard;
