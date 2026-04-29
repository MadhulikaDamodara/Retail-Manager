import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import SellerDashboard from './pages/seller/Dashboard';
import BuyerDashboard from './pages/buyer/Dashboard';
import CustomerDashboard from './pages/customer/Dashboard';
import Unauthorized from './pages/Unauthorized';

function App() {
  const { user } = useAuth();

  return (
    <div className="app-container">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        
        {/* Default route based on role if logged in */}
        <Route 
          path="/" 
          element={
            !user ? <Navigate to="/login" /> :
            user.role === 'SELLER' ? <Navigate to="/seller" /> :
            (user.role === 'BUYER_ADMIN' || user.role === 'BUYER_STAFF') ? <Navigate to="/buyer" /> :
            user.role === 'CUSTOMER' ? <Navigate to="/customer" /> :
            <Navigate to="/login" />
          } 
        />

        {/* SELLER ROUTES */}
        <Route path="/seller/*" element={
          <ProtectedRoute allowedRoles={['SELLER']}>
            <SellerDashboard />
          </ProtectedRoute>
        } />

        {/* BUYER ROUTES */}
        <Route path="/buyer/*" element={
          <ProtectedRoute allowedRoles={['BUYER_ADMIN', 'BUYER_STAFF']}>
            <BuyerDashboard />
          </ProtectedRoute>
        } />

        {/* CUSTOMER ROUTES */}
        <Route path="/customer/*" element={
          <ProtectedRoute allowedRoles={['CUSTOMER']}>
            <CustomerDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

export default App;
