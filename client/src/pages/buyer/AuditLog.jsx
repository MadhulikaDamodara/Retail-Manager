import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiFileText } from 'react-icons/fi';

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axios.get('/buyer/audit');
        setLogs(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="inventory-view">
      <div className="view-header">
        <h1><FiFileText /> Inventory Audit Log</h1>
        <p style={{color: 'var(--text-secondary)'}}>Track every stock movement (IN, OUT, DAMAGE, EXPIRY)</p>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Date & Time</th>
            <th>Product</th>
            <th>Type</th>
            <th>Change</th>
            <th>Previous Stock</th>
            <th>New Stock</th>
            <th>Reason</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log._id}>
              <td>{new Date(log.createdAt).toLocaleString()}</td>
              <td>{log.product_id?.name || 'Unknown'}</td>
              <td>
                <span className={`status-badge ${log.change_type === 'IN' ? 'status-delivered' : log.change_type === 'OUT' ? 'status-processing' : 'status-cancelled'}`}>
                  {log.change_type}
                </span>
              </td>
              <td style={{ fontWeight: 'bold', color: log.change_type === 'IN' ? '#10b981' : '#ef4444' }}>
                {log.change_type === 'IN' ? '+' : '-'}{log.quantity_changed}
              </td>
              <td>{log.previous_stock}</td>
              <td>{log.new_stock}</td>
              <td>{log.reason || 'N/A'}</td>
            </tr>
          ))}
          {logs.length === 0 && !isLoading && (
            <tr><td colSpan="7" style={{textAlign: 'center', padding: '2rem'}}>No audit logs found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
export default AuditLog;
