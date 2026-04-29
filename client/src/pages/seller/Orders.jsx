import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiClock, FiCheck, FiTruck, FiX } from 'react-icons/fi';

const Orders = () => {
  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const res = await axios.get('/seller/restock-requests');
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      // If accepting, set expected delivery to 3 days from now
      const payload = { status: newStatus };
      if (newStatus === 'ACCEPTED') {
        payload.expectedDeliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      }
      
      await axios.put(`/seller/restock-requests/${id}/status`, payload);
      fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="orders-view">
      <div className="view-header" style={{ marginBottom: '1rem' }}>
        <h1>B2B Restock Requests</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage incoming stock requests from Buyers.</p>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Buyer / Store</th>
            <th>Total Value</th>
            <th>Items</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map(req => (
            <tr key={req._id}>
              <td>{new Date(req.createdAt).toLocaleDateString()}</td>
              <td>
                <div style={{ fontWeight: 'bold' }}>{req.store_id?.shopName || req.store_id?.name || 'Unknown'}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{req.store_id?.address}</div>
              </td>
              <td>₹{req.total_amount}</td>
              <td>
                <div style={{ fontSize: '0.9rem' }}>
                  {req.products.map((p, i) => (
                    <div key={i}>{p.product_id?.name} (x{p.quantity})</div>
                  ))}
                </div>
              </td>
              <td>
                <span className={`status-badge status-${req.status.toLowerCase()}`}>
                  {req.status === 'PENDING' && <FiClock />}
                  {req.status === 'ACCEPTED' && <FiCheck />}
                  {req.status === 'DELIVERED' && <FiTruck />}
                  {req.status === 'REJECTED' && <FiX />}
                  {' '}{req.status}
                </span>
              </td>
              <td>
                {req.status === 'PENDING' && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button 
                      onClick={() => updateStatus(req._id, 'ACCEPTED')}
                      style={{ background: '#10b981', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', flex: 1 }}>
                      Accept
                    </button>
                    <button 
                      onClick={() => updateStatus(req._id, 'REJECTED')}
                      style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', flex: 1 }}>
                      Reject
                    </button>
                  </div>
                )}
                {req.status === 'ACCEPTED' && (
                  <button 
                    onClick={() => updateStatus(req._id, 'DELIVERED')}
                    style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', width: '100%' }}>
                    Mark Delivered
                  </button>
                )}
              </td>
            </tr>
          ))}
          {requests.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No restock requests yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Orders;
