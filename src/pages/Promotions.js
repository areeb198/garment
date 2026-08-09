import React, { useState, useEffect } from 'react';
import { BsPlus, BsTrash, BsTags, BsTag } from 'react-icons/bs';

export default function Promotions() {
  const [promotions, setPromotions] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [activeTab, setActiveTab] = useState('promotions');
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [promoForm, setPromoForm] = useState({ name: '', type: 'flat_percent', value: '', min_quantity: 1, min_amount: 0, buy_quantity: '', get_quantity: '', start_date: '', end_date: '', is_active: 1 });
  const [couponForm, setCouponForm] = useState({ code: '', type: 'percentage', value: '', min_amount: 0, max_uses: 1, start_date: '', end_date: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setPromotions(await window.electronAPI.getPromotions());
    setCoupons(await window.electronAPI.getCoupons());
  };

  const handleSavePromo = async () => {
    if (!promoForm.name || !promoForm.value) { alert('Name and value required'); return; }
    await window.electronAPI.addPromotion({ ...promoForm, value: parseFloat(promoForm.value) });
    setShowPromoModal(false);
    setPromoForm({ name: '', type: 'flat_percent', value: '', min_quantity: 1, min_amount: 0, buy_quantity: '', get_quantity: '', start_date: '', end_date: '', is_active: 1 });
    loadData();
  };

  const handleDeletePromo = async (id) => {
    if (window.confirm('Delete this promotion?')) { await window.electronAPI.deletePromotion(id); loadData(); }
  };

  const handleSaveCoupon = async () => {
    if (!couponForm.code || !couponForm.value) { alert('Code and value required'); return; }
    await window.electronAPI.addCoupon({ ...couponForm, value: parseFloat(couponForm.value), code: couponForm.code.toUpperCase() });
    setShowCouponModal(false);
    setCouponForm({ code: '', type: 'percentage', value: '', min_amount: 0, max_uses: 1, start_date: '', end_date: '' });
    loadData();
  };

  const promoTypes = { flat_percent: 'Flat % Off', flat_amount: 'Flat Rs. Off', buy_x_get_y: 'Buy X Get Y Free' };

  return (
    <div>
      <div className="tabs">
        <button className={`tab ${activeTab === 'promotions' ? 'active' : ''}`} onClick={() => setActiveTab('promotions')}><BsTags /> Promotions</button>
        <button className={`tab ${activeTab === 'coupons' ? 'active' : ''}`} onClick={() => setActiveTab('coupons')}><BsTag /> Coupons</button>
      </div>

      {activeTab === 'promotions' && (
        <>
          <div className="search-filter-bar">
            <button className="btn btn-primary" onClick={() => setShowPromoModal(true)}><BsPlus /> Add Promotion</button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Name</th><th>Type</th><th>Value</th><th>Min Qty</th><th>Min Amount</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {promotions.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td><span className="badge badge-purple">{promoTypes[p.type] || p.type}</span></td>
                    <td>{p.type === 'flat_percent' ? p.value + '%' : p.type === 'buy_x_get_y' ? 'Buy ' + p.buy_quantity + ' Get ' + p.get_quantity : 'Rs. ' + p.value}</td>
                    <td>{p.min_quantity}</td>
                    <td>Rs. {p.min_amount}</td>
                    <td><span className={`badge ${p.is_active ? 'badge-success' : 'badge-danger'}`}>{p.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => handleDeletePromo(p.id)}><BsTrash /></button></td>
                  </tr>
                ))}
                {promotions.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No promotions yet</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'coupons' && (
        <>
          <div className="search-filter-bar">
            <button className="btn btn-primary" onClick={() => setShowCouponModal(true)}><BsPlus /> Add Coupon</button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Code</th><th>Type</th><th>Value</th><th>Min Amount</th><th>Uses</th><th>Max Uses</th><th>Status</th></tr>
              </thead>
              <tbody>
                {coupons.map(c => (
                  <tr key={c.id}>
                    <td><span className="badge badge-success" style={{ fontSize: 13, padding: '4px 10px' }}>{c.code}</span></td>
                    <td>{c.type === 'percentage' ? 'Percentage' : 'Fixed Amount'}</td>
                    <td>{c.type === 'percentage' ? c.value + '%' : 'Rs. ' + c.value}</td>
                    <td>Rs. {c.min_amount}</td>
                    <td>{c.used_count}</td>
                    <td>{c.max_uses}</td>
                    <td><span className={`badge ${c.used_count < c.max_uses ? 'badge-success' : 'badge-danger'}`}>{c.used_count < c.max_uses ? 'Active' : 'Used Up'}</span></td>
                  </tr>
                ))}
                {coupons.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No coupons yet</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showPromoModal && (
        <div className="modal-overlay" onClick={() => setShowPromoModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Add Promotion</h3><button className="modal-close" onClick={() => setShowPromoModal(false)}>x</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Name *</label><input type="text" className="form-input" value={promoForm.name} onChange={e => setPromoForm({ ...promoForm, name: e.target.value })} placeholder="e.g., Summer Sale" /></div>
              <div className="form-group"><label>Type *</label>
                <select className="form-input" value={promoForm.type} onChange={e => setPromoForm({ ...promoForm, type: e.target.value })}>
                  <option value="flat_percent">Flat % Off</option>
                  <option value="flat_amount">Flat Rs. Off</option>
                  <option value="buy_x_get_y">Buy X Get Y Free</option>
                </select>
              </div>
              {promoForm.type === 'buy_x_get_y' ? (
                <div className="form-row">
                  <div className="form-group"><label>Buy Qty</label><input type="number" className="form-input" value={promoForm.buy_quantity} onChange={e => setPromoForm({ ...promoForm, buy_quantity: e.target.value })} /></div>
                  <div className="form-group"><label>Get Free Qty</label><input type="number" className="form-input" value={promoForm.get_quantity} onChange={e => setPromoForm({ ...promoForm, get_quantity: e.target.value })} /></div>
                </div>
              ) : (
                <div className="form-group"><label>{promoForm.type === 'flat_percent' ? 'Percentage (%)' : 'Amount (Rs.)'} *</label><input type="number" className="form-input" value={promoForm.value} onChange={e => setPromoForm({ ...promoForm, value: e.target.value })} /></div>
              )}
              <div className="form-row">
                <div className="form-group"><label>Min Qty</label><input type="number" className="form-input" value={promoForm.min_quantity} onChange={e => setPromoForm({ ...promoForm, min_quantity: e.target.value })} /></div>
                <div className="form-group"><label>Min Bill Amount</label><input type="number" className="form-input" value={promoForm.min_amount} onChange={e => setPromoForm({ ...promoForm, min_amount: e.target.value })} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Start Date</label><input type="date" className="form-input" value={promoForm.start_date} onChange={e => setPromoForm({ ...promoForm, start_date: e.target.value })} /></div>
                <div className="form-group"><label>End Date</label><input type="date" className="form-input" value={promoForm.end_date} onChange={e => setPromoForm({ ...promoForm, end_date: e.target.value })} /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowPromoModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSavePromo}>Save Promotion</button>
            </div>
          </div>
        </div>
      )}

      {showCouponModal && (
        <div className="modal-overlay" onClick={() => setShowCouponModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Add Coupon</h3><button className="modal-close" onClick={() => setShowCouponModal(false)}>x</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Coupon Code *</label><input type="text" className="form-input" value={couponForm.code} onChange={e => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} placeholder="e.g., EID2026" /></div>
              <div className="form-group"><label>Type *</label>
                <select className="form-input" value={couponForm.type} onChange={e => setCouponForm({ ...couponForm, type: e.target.value })}>
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>
              <div className="form-group"><label>{couponForm.type === 'percentage' ? 'Percentage (%)' : 'Amount (Rs.)'} *</label><input type="number" className="form-input" value={couponForm.value} onChange={e => setCouponForm({ ...couponForm, value: e.target.value })} /></div>
              <div className="form-row">
                <div className="form-group"><label>Min Bill Amount</label><input type="number" className="form-input" value={couponForm.min_amount} onChange={e => setCouponForm({ ...couponForm, min_amount: e.target.value })} /></div>
                <div className="form-group"><label>Max Uses</label><input type="number" className="form-input" value={couponForm.max_uses} onChange={e => setCouponForm({ ...couponForm, max_uses: e.target.value })} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Start Date</label><input type="date" className="form-input" value={couponForm.start_date} onChange={e => setCouponForm({ ...couponForm, start_date: e.target.value })} /></div>
                <div className="form-group"><label>End Date</label><input type="date" className="form-input" value={couponForm.end_date} onChange={e => setCouponForm({ ...couponForm, end_date: e.target.value })} /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowCouponModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveCoupon}>Save Coupon</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
