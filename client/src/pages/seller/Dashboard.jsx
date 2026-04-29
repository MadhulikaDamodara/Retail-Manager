import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Inventory from './Inventory';
import Orders from './Orders';
import Ledger from './Ledger';
import Bidding from './Bidding';
import './Seller.css';
import { FiBox, FiShoppingCart, FiDollarSign, FiLogOut, FiMenu, FiTrendingUp } from 'react-icons/fi';

const SellerDashboard = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState({ totalProducts: 0, pendingRequests: 0 });

  useEffect(() => {
    axios.get('/seller/stats').then(res => setStats(res.data)).catch(console.error);
  }, [location.pathname]);

  const isActive = (path) => {
    return location.pathname.includes(path) ? 'active' : '';
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>Supplier Panel</h2>
        </div>
        <nav className="sidebar-nav">
          <Link to="/seller/inventory" className={`nav-item ${isActive('inventory')}`}>
            <FiBox className="icon" /> <span>Inventory</span>
          </Link>
          <Link to="/seller/orders" className={`nav-item ${isActive('orders')}`}>
            <FiShoppingCart className="icon" /> <span>Orders</span>
          </Link>
          <Link to="/seller/ledger" className={`nav-item ${isActive('ledger')}`}>
            <FiDollarSign className="icon" /> <span>Settlement Ledger</span>
          </Link>
          <Link to="/seller/bids" className={`nav-item ${isActive('bids')}`}>
            <FiTrendingUp className="icon" /> <span>Marketplace Leads</span>
          </Link>
        </nav>
        <div className="sidebar-footer">
          <button onClick={logout} className="logout-btn">
            <FiLogOut className="icon" /> <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(!isSidebarOpen)}>
            <FiMenu />
          </button>
          <div className="user-profile">
            <span className="user-name">{user?.name || 'Seller'}</span>
            <div className="avatar">{user?.name?.charAt(0) || 'S'}</div>
          </div>
        </header>
        
        <div style={{ display: 'flex', gap: '1rem', padding: '1.5rem 2rem 0', overflowX: 'auto' }}>
          <div style={{ flex: 1, minWidth: '150px', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Products</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.totalProducts}</div>
          </div>
          <div style={{ flex: 1, minWidth: '150px', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid #f59e0b' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Pending Requests</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: stats.pendingRequests > 0 ? '#f59e0b' : 'var(--text-primary)' }}>
              {stats.pendingRequests}
            </div>
          </div>
        </div>

        <div className="content-area">
          <Routes>
            <Route path="/" element={<Inventory />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="orders" element={<Orders />} />
            <Route path="ledger" element={<Ledger />} />
            <Route path="bids" element={<Bidding />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default SellerDashboard;
