import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Inventory from './Inventory';
import Restock from './Restock';
import POS from './POS';
import AuditLog from './AuditLog';
import Shrinkage from './Shrinkage';
import Ledger from './Ledger';
import Sourcing from './Sourcing';
import './Buyer.css';
import { FiBox, FiShoppingCart, FiMonitor, FiLogOut, FiMenu, FiFileText, FiTrash2, FiDollarSign, FiMessageSquare } from 'react-icons/fi';

const BuyerDashboard = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState({ lowStock: 0, expiring: 0, pendingPayments: 0, totalItems: 0 });

  useEffect(() => {
    axios.get('/buyer/stats').then(res => setStats(res.data)).catch(console.error);
  }, [location.pathname]);

  const isActive = (path) => {
    return location.pathname.includes(path) ? 'active' : '';
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>Shop Admin</h2>
        </div>
        <nav className="sidebar-nav">
          <Link to="/buyer/pos" className={`nav-item ${isActive('pos')}`}>
            <FiMonitor className="icon" /> <span>POS Billing</span>
          </Link>
          <Link to="/buyer/inventory" className={`nav-item ${isActive('inventory')}`}>
            <FiBox className="icon" /> <span>Shop Inventory</span>
          </Link>
          <Link to="/buyer/restock" className={`nav-item ${isActive('restock')}`}>
            <FiShoppingCart className="icon" /> <span>Smart Restock</span>
          </Link>
          <Link to="/buyer/audit" className={`nav-item ${isActive('audit')}`}>
            <FiFileText className="icon" /> <span>Audit Log</span>
          </Link>
          <Link to="/buyer/shrinkage" className={`nav-item ${isActive('shrinkage')}`}>
            <FiTrash2 className="icon" /> <span>Shrinkage Tracker</span>
          </Link>
          <Link to="/buyer/ledger" className={`nav-item ${isActive('ledger')}`}>
            <FiDollarSign className="icon" /> <span>Supplier Ledger</span>
          </Link>
          <Link to="/buyer/sourcing" className={`nav-item ${isActive('sourcing')}`}>
            <FiMessageSquare className="icon" /> <span>B2B Sourcing</span>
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
            <span className="user-name">{user?.name || 'Shop Admin'}</span>
            <div className="avatar" style={{ background: 'linear-gradient(135deg, #10b981, #047857)' }}>
              {user?.name?.charAt(0) || 'B'}
            </div>
          </div>
        </header>
        
        <div style={{ display: 'flex', gap: '1rem', padding: '1.5rem 2rem 0', overflowX: 'auto' }}>
          <div style={{ flex: 1, minWidth: '150px', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid #f59e0b' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Low Stock</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.lowStock} Items</div>
          </div>
          <div style={{ flex: 1, minWidth: '150px', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Expiring Soon</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.expiring} Items</div>
          </div>
          <div style={{ flex: 1, minWidth: '150px', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid #10b981' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>BNPL Dues</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹{stats.pendingPayments}</div>
          </div>
        </div>

        <div className="content-area">
          <Routes>
            <Route path="/" element={<POS />} />
            <Route path="pos" element={<POS />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="restock" element={<Restock />} />
            <Route path="audit" element={<AuditLog />} />
            <Route path="shrinkage" element={<Shrinkage />} />
            <Route path="ledger" element={<Ledger />} />
            <Route path="sourcing" element={<Sourcing />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default BuyerDashboard;
