import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiPlus, FiMessageSquare, FiCheck, FiX } from 'react-icons/fi';

const Sourcing = () => {
  const [requests, setRequests] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    productName: '', description: '', quantityNeeded: '', targetBudget: '', deadline: ''
  });
  const [bidsModal, setBidsModal] = useState(null); // requestId
  const [bids, setBids] = useState([]);

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    const res = await axios.get('/buyer/sourcing-requests');
    setRequests(res.data);
  };

  const createRequest = async (e) => {
    e.preventDefault();
    await axios.post('/buyer/sourcing-requests', formData);
    setShowModal(false);
    setFormData({ productName: '', description: '', quantityNeeded: '', targetBudget: '', deadline: '' });
    fetchRequests();
  };

  const viewBids = async (id) => {
    const res = await axios.get(`/buyer/sourcing-requests/${id}/bids`);
    setBids(res.data);
    setBidsModal(id);
  };

  const handleBidAction = async (bidId, action, counterPrice = null) => {
    await axios.put(`/buyer/sourcing-requests/bids/${bidId}/action`, { action, counterPrice });
    viewBids(bidsModal);
    fetchRequests();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Sourcing Requests (Bidding)</h2>
        <button className="primary-btn" onClick={() => setShowModal(true)}>
          <FiPlus /> New Request
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Product Needed</th>
              <th>Qty</th>
              <th>Budget</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(r => (
              <tr key={r._id}>
                <td>{r.productName}</td>
                <td>{r.quantityNeeded}</td>
                <td>₹{r.targetBudget}</td>
                <td>{r.deadline ? new Date(r.deadline).toLocaleDateString() : 'N/A'}</td>
                <td><span className={`status-badge ${r.status.toLowerCase()}`}>{r.status}</span></td>
                <td>
                  <button className="action-btn" onClick={() => viewBids(r._id)}>
                    <FiMessageSquare /> View Bids
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Create Sourcing Request</h3>
            <form onSubmit={createRequest}>
              <div className="form-group">
                <label>Product Name</label>
                <input required value={formData.productName} onChange={e => setFormData({...formData, productName: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Quantity Needed</label>
                <input type="number" required value={formData.quantityNeeded} onChange={e => setFormData({...formData, quantityNeeded: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Target Budget (₹)</label>
                <input type="number" required value={formData.targetBudget} onChange={e => setFormData({...formData, targetBudget: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="primary-btn">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {bidsModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <h3>Bids for Request</h3>
            {bids.length === 0 ? <p>No bids yet.</p> : (
              bids.map(b => (
                <div key={b._id} style={{ border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                  <h4>Seller: {b.sellerId?.shopName || 'Unknown'}</h4>
                  <p><strong>Offered Price:</strong> ₹{b.priceOffered}</p>
                  <p><strong>Delivery:</strong> {b.deliveryTimeDays} Days</p>
                  {b.notes && <p><strong>Notes:</strong> {b.notes}</p>}
                  <p><strong>Status:</strong> {b.status}</p>
                  
                  {b.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <button className="primary-btn" onClick={() => handleBidAction(b._id, 'ACCEPTED')}><FiCheck /> Accept</button>
                      <button className="secondary-btn" onClick={() => handleBidAction(b._id, 'REJECTED')}><FiX /> Reject</button>
                      <button className="action-btn" onClick={() => {
                        const price = prompt('Enter counter price:');
                        if (price) handleBidAction(b._id, 'COUNTER_OFFER', Number(price));
                      }}>Counter Offer</button>
                    </div>
                  )}
                </div>
              ))
            )}
            <button className="secondary-btn" onClick={() => setBidsModal(null)} style={{ marginTop: '1rem' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sourcing;
