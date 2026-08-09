import React, { useState, useEffect } from 'react';
import { BsPlus, BsTrash, BsPeople, BsSearch } from 'react-icons/bs';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', preferred_sizes: '', preferred_colors: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => { setCustomers(await window.electronAPI.getCustomers()); };

  const handleSave = async () => {
    if (!form.name) { alert('Name is required'); return; }
    if (editingCustomer) {
      await window.electronAPI.updateCustomer(editingCustomer.id, form);
    } else {
      await window.electronAPI.addCustomer(form);
    }
    setShowModal(false);
    setEditingCustomer(null);
    setForm({ name: '', phone: '', email: '', address: '', preferred_sizes: '', preferred_colors: '' });
    loadData();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this customer?')) { await window.electronAPI.deleteCustomer(id); loadData(); }
  };

  const filtered = customers.filter(c => {
    if (!search) return true;
    const s = search.toLowerCase();
    return c.name?.toLowerCase().includes(s) || c.phone?.includes(s) || c.email?.toLowerCase().includes(s);
  });

  return (
    <div>
      <div className="search-filter-bar">
        <input type="text" placeholder="Search by name, phone, email..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1 }} />
        <button className="btn btn-primary" onClick={() => { setEditingCustomer(null); setForm({ name: '', phone: '', email: '', address: '', preferred_sizes: '', preferred_colors: '' }); setShowModal(true); }}>
          <BsPlus /> Add Customer
        </button>
      </div>

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon icon-purple"><BsPeople /></div>
          <div className="stat-value">{customers.length}</div>
          <div className="stat-label">Total Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon icon-green"><BsPeople /></div>
          <div className="stat-value">{customers.filter(c => c.total_purchases > 0).length}</div>
          <div className="stat-label">Active Buyers</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon icon-orange"><BsPeople /></div>
          <div className="stat-value">Rs. {customers.reduce((s, c) => s + (c.credit_balance || 0), 0).toLocaleString()}</div>
          <div className="stat-label">Total Credit Outstanding</div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>Name</th><th>Phone</th><th>Email</th><th>Purchases</th><th>Total Spent</th><th>Credit Balance</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>{c.phone || '-'}</td>
                <td style={{ color: 'var(--text-muted)' }}>{c.email || '-'}</td>
                <td>{c.total_purchases}</td>
                <td style={{ color: 'var(--success)' }}>Rs. {c.total_spent?.toLocaleString() || 0}</td>
                <td>{c.credit_balance > 0 ? <span className="badge badge-warning">Rs. {c.credit_balance}</span> : '-'}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => { setEditingCustomer(c); setForm({ name: c.name, phone: c.phone || '', email: c.email || '', address: c.address || '', preferred_sizes: c.preferred_sizes || '', preferred_colors: c.preferred_colors || '' }); setShowModal(true); }}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}><BsTrash /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No customers found</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editingCustomer ? 'Edit Customer' : 'Add Customer'}</h3><button className="modal-close" onClick={() => setShowModal(false)}>x</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Name *</label><input type="text" className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
              <div className="form-row">
                <div className="form-group"><label>Phone</label><input type="text" className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                <div className="form-group"><label>Email</label><input type="email" className="form-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Address</label><textarea className="form-input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2} /></div>
              <div className="form-row">
                <div className="form-group"><label>Preferred Sizes</label><input type="text" className="form-input" value={form.preferred_sizes} onChange={e => setForm({ ...form, preferred_sizes: e.target.value })} placeholder="e.g., M, L, XL" /></div>
                <div className="form-group"><label>Preferred Colors</label><input type="text" className="form-input" value={form.preferred_colors} onChange={e => setForm({ ...form, preferred_colors: e.target.value })} placeholder="e.g., Blue, Black" /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>{editingCustomer ? 'Update' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
