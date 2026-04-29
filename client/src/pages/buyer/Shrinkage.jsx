import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiTrash2, FiPlus } from 'react-icons/fi';

const Shrinkage = () => {
  const [logs, setLogs] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ product_id: '', wasted_quantity: '', reason: 'DAMAGE', notes: '' });

  const fetchData = async () => {
    try {
      const [shrinkageRes, invRes] = await Promise.all([
        axios.get('/buyer/shrinkage'),
        axios.get('/buyer/inventory')
      ]);
      setLogs(shrinkageRes.data);
      setInventory(invRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/buyer/shrinkage', formData);
      setModalOpen(false);
      fetchData();
      setFormData({ product_id: '', wasted_quantity: '', reason: 'DAMAGE', notes: '' });
      alert('Shrinkage logged successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error logging shrinkage');
    }
  };

  return (
    <div className="inventory-view">
      <div className="view-header">
        <h1><FiTrash2 /> Shrinkage Tracker</h1>
        <button className="primary-btn" onClick={() => setModalOpen(true)}><FiPlus /> Log Shrinkage</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Product</th>
            <th>Wasted Qty</th>
            <th>Reason</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log._id}>
              <td>{new Date(log.createdAt).toLocaleDateString()}</td>
              <td>{log.product_id?.name || 'Unknown'}</td>
              <td style={{ color: '#ef4444', fontWeight: 'bold' }}>-{log.wasted_quantity}</td>
              <td><span className="status-badge status-cancelled">{log.reason}</span></td>
              <td>{log.notes || 'N/A'}</td>
            </tr>
          ))}
          {logs.length === 0 && (
            <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No shrinkage logged yet. Great job!</td></tr>
          )}
        </tbody>
      </table>

      {isModalOpen && (
        <div className="modal-overlay" style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.7)', display:'flex', justifyContent:'center', alignItems:'center', zIndex:1000}}>
          <div className="modal-content" style={{background:'var(--bg-secondary)', padding:'2rem', borderRadius:'8px', width:'100%', maxWidth:'500px'}}>
            <h2>Log Damage or Expiry</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Select Product</label>
                <select name="product_id" value={formData.product_id} onChange={(e) => setFormData({...formData, product_id: e.target.value})} required>
                  <option value="">-- Choose Product --</option>
                  {inventory.map(item => (
                    <option key={item._id} value={item._id}>{item.name} (Stock: {item.stockQuantity})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity Lost</label>
                <input type="number" min="1" value={formData.wasted_quantity} onChange={(e) => setFormData({...formData, wasted_quantity: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Reason</label>
                <select value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})}>
                  <option value="DAMAGE">Damaged</option>
                  <option value="EXPIRY">Expired</option>
                  <option value="THEFT">Theft</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input type="text" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
              </div>
              <div style={{display:'flex', gap:'1rem', marginTop:'1.5rem'}}>
                <button type="button" onClick={() => setModalOpen(false)} style={{flex:1, padding:'0.8rem', borderRadius:'6px', background:'transparent', color:'var(--text-primary)', border:'1px solid var(--border-color)'}}>Cancel</button>
                <button type="submit" className="primary-btn" style={{flex:1}}>Save Log</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Shrinkage;
