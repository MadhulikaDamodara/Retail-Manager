import { useState, useEffect } from 'react';
import axios from '../../api/axios';

const Ledger = () => {
  const [ledgerData, setLedgerData] = useState([]);

  const fetchLedger = async () => {
    try {
      const res = await axios.get('/seller/orders');
      
      // Process orders to group by buyer
      const processedData = res.data.reduce((acc, order) => {
        const buyerId = order.buyerId?._id;
        if (!buyerId) return acc;
        
        if (!acc[buyerId]) {
          acc[buyerId] = {
            buyerName: order.buyerId.shopName || order.buyerId.name,
            totalOrders: 0,
            amountPaid: 0,
            amountPending: 0
          };
        }
        
        acc[buyerId].totalOrders += 1;
        acc[buyerId].amountPaid += (order.amountPaid || 0);
        acc[buyerId].amountPending += (order.amountPending || order.totalAmount); // If BNPL isn't fully implemented yet, assume totalAmount is pending.
        
        return acc;
      }, {});

      setLedgerData(Object.values(processedData));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  return (
    <div className="ledger-view">
      <div className="view-header">
        <h1>Settlement Ledger (BNPL Tracker)</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', borderLeft: '4px solid #10b981' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Received</h3>
          <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#10b981' }}>
            ₹{ledgerData.reduce((sum, item) => sum + item.amountPaid, 0).toFixed(2)}
          </p>
        </div>
        <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Pending (Credit)</h3>
          <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#ef4444' }}>
            ₹{ledgerData.reduce((sum, item) => sum + item.amountPending, 0).toFixed(2)}
          </p>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Buyer / Shop</th>
            <th>Total Orders</th>
            <th>Amount Paid</th>
            <th>Pending Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {ledgerData.map((data, idx) => (
            <tr key={idx}>
              <td>{data.buyerName}</td>
              <td>{data.totalOrders}</td>
              <td style={{ color: '#34d399' }}>₹{data.amountPaid.toFixed(2)}</td>
              <td style={{ color: '#f87171' }}>₹{data.amountPending.toFixed(2)}</td>
              <td>
                {data.amountPending > 0 ? (
                  <span className="status-badge status-pending">Credit Active</span>
                ) : (
                  <span className="status-badge status-accepted">Settled</span>
                )}
              </td>
            </tr>
          ))}
          {ledgerData.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No ledger data available.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Ledger;
