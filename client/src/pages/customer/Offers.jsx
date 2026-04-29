import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { FiClock, FiTrendingDown } from 'react-icons/fi';

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      const res = await axios.get('/customer/offers');
      setOffers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '3rem', textAlign: 'center', paddingTop: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
          <FiTrendingDown color="#10b981" /> Smart Offers & Flash Sales
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          Grab these deals before they're gone! Discounts applied automatically based on stock levels and expiry.
        </p>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center' }}>Loading offers...</div>
      ) : (
        <div className="customer-grid">
          {offers.map(p => {
            // Simulated discount logic
            const isNearExpiry = p.expiryDate && new Date(p.expiryDate) <= new Date(new Date().setMonth(new Date().getMonth() + 1));
            const isHeavyStock = p.stockQuantity > 50;
            
            let discount = 0;
            if (isNearExpiry) discount += 30; // 30% off
            if (isHeavyStock) discount += 15; // 15% off
            
            const discountedPrice = p.sellingPrice * (1 - (discount/100));

            return (
              <div key={p._id} className="store-card" style={{ position: 'relative', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                <div className="flash-sale-badge">
                  {discount}% OFF
                </div>
                
                <div className="store-card-img" style={{ background: 'linear-gradient(45deg, #450a0a, #7f1d1d)', padding: 0, overflow: 'hidden' }}>
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px 12px 0 0', opacity: 0.8 }} /> : '🎁'}
                </div>
                
                <div className="store-card-body">
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    {isNearExpiry && <span className="stock-status out-of-stock" style={{ margin: 0 }}><FiClock /> Near Expiry</span>}
                    {isHeavyStock && <span className="stock-status in-stock" style={{ margin: 0 }}>Heavy Stock</span>}
                  </div>
                  
                  <h3 className="store-card-title">{p.name}</h3>
                  <div className="store-card-meta">Available at: {p.shopId?.shopName || p.shopId?.name}</div>
                  
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#10b981' }}>
                      ₹{discountedPrice.toFixed(2)}
                    </span>
                    <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', textDecoration: 'line-through', paddingBottom: '4px' }}>
                      ₹{p.sellingPrice.toFixed(2)}
                    </span>
                  </div>
                  
                  <button className="primary-btn" style={{ width: '100%', marginTop: '1.5rem', background: 'linear-gradient(to right, #ef4444, #f97316)' }}>
                    Grab Deal Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {!isLoading && offers.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '3rem' }}>
          No special offers available right now. Check back later!
        </div>
      )}
    </div>
  );
};

export default Offers;
