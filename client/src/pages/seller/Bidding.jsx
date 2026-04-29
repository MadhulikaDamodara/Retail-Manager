import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiTrendingUp } from 'react-icons/fi';

const Bidding = () => {
  const [requests, setRequests] = useState([]);
  const [bidModal, setBidModal] = useState(null); // request object
  const [formData, setFormData] = useState({ priceOffered: '', deliveryTimeDays: '', notes: '' });

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    const res = await axios.get('/seller/sourcing-requests');
    setRequests(res.data);
  };

  const submitBid = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/seller/sourcing-requests/${bidModal._id}/bid`, formData);
      alert('Bid submitted successfully!');
      setBidModal(null);
      setFormData({ priceOffered: '', deliveryTimeDays: '', notes: '' });
      // In a real app we'd refresh or mark it as bid, for now just close modal
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting bid');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Marketplace Leads</h2>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Buyer</th>
              <th>Product Needed</th>
              <th>Qty</th>
              <th>Budget</th>
              <th>Deadline</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(r => (
              <tr key={r._id}>
                <td>{r.buyerId?.shopName} ({r.buyerId?.city})</td>
                <td>{r.productName}</td>
                <td>{r.quantityNeeded}</td>
                <td>₹{r.targetBudget}</td>
                <td>{r.deadline ? new Date(r.deadline).toLocaleDateString() : 'N/A'}</td>
                <td>
                  <button className="primary-btn" onClick={() => setBidModal(r)}>
                    <FiTrendingUp /> Submit Quote
                  </button>
                </td>
              </tr>
            ))}
            {requests.length === 0 && <tr><td colSpan="6" style={{textAlign: 'center'}}>No open leads available right now.</td></tr>}
          </tbody>
        </table>
      </div>

      {bidModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Submit Bid for {bidModal.productName}</h3>
            <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Buyer Budget: ₹{bidModal.targetBudget} | Qty: {bidModal.quantityNeeded}
            </p>
            <form onSubmit={submitBid}>
              <div className="form-group">
                <label>Your Price (₹)</label>
                <input type="number" required value={formData.priceOffered} onChange={e => setFormData({...formData, priceOffered: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Delivery Time (Days)</label>
                <input type="number" required value={formData.deliveryTimeDays} onChange={e => setFormData({...formData, deliveryTimeDays: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="e.g. Can deliver earlier if required" />
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setBidModal(null)}>Cancel</button>
                <button type="submit" className="primary-btn">Submit Bid</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bidding;
