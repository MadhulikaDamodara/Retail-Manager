import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiAlertTriangle } from 'react-icons/fi';

const Inventory = () => {
  const [inventory, setInventory] = useState([]);

  const fetchInventory = async () => {
    try {
      const res = await axios.get('/buyer/inventory');
      setInventory(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  return (
    <div className="inventory-view">
      <div className="view-header">
        <h1>Shop Inventory</h1>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Product Name</th>
            <th>Category</th>
            <th>Selling Price</th>
            <th>Cost Price</th>
            <th>Stock</th>
            <th>Alerts</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.category || 'N/A'}</td>
              <td>₹{p.sellingPrice}</td>
              <td>₹{p.costPrice}</td>
              <td style={{ fontWeight: 'bold', color: p.stockQuantity <= p.lowStockThreshold ? '#ef4444' : 'inherit' }}>
                {p.stockQuantity}
              </td>
              <td>
                {p.stockQuantity <= p.lowStockThreshold && (
                  <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <FiAlertTriangle /> Low Stock
                  </span>
                )}
              </td>
            </tr>
          ))}
          {inventory.length === 0 && (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No inventory found. Go to Smart Restock to buy from sellers!</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Inventory;
