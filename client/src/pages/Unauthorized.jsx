import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Unauthorized = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <h1>403 - Unauthorized</h1>
      <p style={{ color: 'var(--text-secondary)', margin: '10px 0 20px' }}>
        You do not have permission to view this page, or your session is invalid.
      </p>
      <div style={{ display: 'flex', gap: '10px' }}>
        <Link to="/" className="primary-btn" style={{ textDecoration: 'none', width: 'auto' }}>
          Go Home
        </Link>
        <button onClick={handleLogout} className="primary-btn" style={{ width: 'auto', backgroundColor: '#ef4444', border: 'none', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
