import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiPlus, FiX } from 'react-icons/fi';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    baseWholesalePrice: '',
    stockQuantity: '',
    expiryDate: '',
  });

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/seller/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // In a real app we would add bulkDiscountTiers to the form as well.
      // For now, let's just submit the core data.
      await axios.post('/seller/products', {
        ...formData,
        baseWholesalePrice: Number(formData.baseWholesalePrice),
        stockQuantity: Number(formData.stockQuantity),
      });
      setModalOpen(false);
      fetchProducts();
      setFormData({ name: '', category: '', baseWholesalePrice: '', stockQuantity: '', expiryDate: '' });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="inventory-view">
      <div className="view-header">
        <h1>Inventory Management</h1>
        <button className="primary-btn" style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setModalOpen(true)}>
          <FiPlus /> Add Product
        </button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Product Name</th>
            <th>Category</th>
            <th>Base Price</th>
            <th>Stock</th>
            <th>Expiry Date</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.category || 'N/A'}</td>
              <td>₹{p.baseWholesalePrice}</td>
              <td>{p.stockQuantity}</td>
              <td>{p.expiryDate ? new Date(p.expiryDate).toLocaleDateString() : 'N/A'}</td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No products found. Add some!</td>
            </tr>
          )}
        </tbody>
      </table>

      {isModalOpen && (
        <div className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', 
          justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="modal-content" style={{
            backgroundColor: 'var(--bg-secondary)', padding: '2rem', 
            borderRadius: '8px', width: '100%', maxWidth: '500px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0 }}>Add New Product</h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.5rem' }}>
                <FiX />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Product Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input type="text" name="category" value={formData.category} onChange={handleChange} />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Wholesale Price (₹)</label>
                  <input type="number" name="baseWholesalePrice" value={formData.baseWholesalePrice} onChange={handleChange} required />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Initial Stock</label>
                  <input type="number" name="stockQuantity" value={formData.stockQuantity} onChange={handleChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>Expiry Date</label>
                <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} />
              </div>
              
              <button type="submit" className="primary-btn" style={{ marginTop: '1rem' }}>Save Product</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
