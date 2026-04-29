import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiDollarSign, FiCreditCard } from 'react-icons/fi';

const Ledger = () => {
  const [ledgers, setLedgers] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  const fetchLedgers = async () => {
    try {
      const res = await axios.get('/buyer/ledger');
      setLedgers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLedgers();
  }, []);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!paymentAmount || isNaN(paymentAmount) || paymentAmount <= 0) {
      return alert('Enter a valid amount');
    }
    if (paymentAmount > selectedSupplier.pending_amount) {
      return alert('Payment cannot exceed pending amount');
    }

    try {
      await axios.post('/buyer/ledger/pay', {
        supplier_id: selectedSupplier.supplier_id._id,
        amount: Number(paymentAmount)
      });
      setModalOpen(false);
      setPaymentAmount('');
      fetchLedgers();
      alert('Payment successful!');
    } catch (err) {
      console.error(err);
      alert('Payment failed');
    }
  };

  const totalPending = ledgers.reduce((sum, l) => sum + l.pending_amount, 0);

  return (
    <div className="inventory-view">
      <div className="view-header" style={{ marginBottom: '1rem' }}>
        <h1><FiDollarSign /> Supplier Ledger (BNPL)</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your accounts payable to wholesale suppliers.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Pending Dues</h3>
          <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#ef4444' }}>
            ₹{totalPending.toFixed(2)}
          </p>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Supplier</th>
            <th>Total Borrowed</th>
            <th>Amount Paid</th>
            <th>Pending Amount</th>
            <th>Last Payment Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {ledgers.map(l => (
            <tr key={l._id}>
              <td>{l.supplier_id?.shopName || l.supplier_id?.name || 'Unknown'}</td>
              <td>₹{l.total_due.toFixed(2)}</td>
              <td style={{ color: '#10b981' }}>₹{l.amount_paid.toFixed(2)}</td>
              <td style={{ color: '#ef4444', fontWeight: 'bold' }}>₹{l.pending_amount.toFixed(2)}</td>
              <td>{l.last_payment_date ? new Date(l.last_payment_date).toLocaleDateString() : 'No payments yet'}</td>
              <td>
                <button 
                  className="primary-btn" 
                  style={{ width: 'auto', padding: '5px 15px', background: l.pending_amount > 0 ? 'var(--accent-color)' : 'var(--bg-secondary)' }}
                  disabled={l.pending_amount <= 0}
                  onClick={() => { setSelectedSupplier(l); setModalOpen(true); }}
                >
                  <FiCreditCard /> Pay Now
                </button>
              </td>
            </tr>
          ))}
          {ledgers.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No BNPL relationships found.</td>
            </tr>
          )}
        </tbody>
      </table>

      {isModalOpen && (
        <div className="modal-overlay" style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.7)', display:'flex', justifyContent:'center', alignItems:'center', zIndex:1000}}>
          <div className="modal-content" style={{background:'var(--bg-secondary)', padding:'2rem', borderRadius:'8px', width:'100%', maxWidth:'400px'}}>
            <h2>Settle Payment</h2>
            <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Paying to: <strong>{selectedSupplier?.supplier_id?.shopName}</strong><br/>
              Max pending: ₹{selectedSupplier?.pending_amount.toFixed(2)}
            </p>
            <form onSubmit={handlePaymentSubmit}>
              <div className="form-group">
                <label>Amount (₹)</label>
                <input type="number" step="0.01" min="1" max={selectedSupplier?.pending_amount} value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} required />
              </div>
              <div style={{display:'flex', gap:'1rem', marginTop:'1.5rem'}}>
                <button type="button" onClick={() => setModalOpen(false)} style={{flex:1, padding:'0.8rem', borderRadius:'6px', background:'transparent', color:'var(--text-primary)', border:'1px solid var(--border-color)'}}>Cancel</button>
                <button type="submit" className="primary-btn" style={{flex:1}}>Confirm Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ledger;
