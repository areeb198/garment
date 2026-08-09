import React, { useState, useEffect } from 'react';
import { BsPlus, BsTrash, BsPersonBadge } from 'react-icons/bs';

export default function Salespersons() {
  const [salespersons, setSalespersons] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', commission_rate: 2.0 });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => { setSalespersons(await window.electronAPI.getSalespersons()); };

  const handleSave = async () => {
    if (!form.name) { alert('Name is required'); return; }
    if (editing) {
      await window.electronAPI.updateSalesperson(editing.id, { ...form, is_active: editing.is_active });
    } else {
      await window.electronAPI.addSalesperson(form);
    }
    setShowModal(false);
    setEditing(null);
    setForm({ name: '', phone: '', commission_rate: 2.0 });
    loadData();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this salesperson?')) { await window.electronAPI.deleteSalesperson(id); loadData(); }
  };

  const toggleActive = async (sp) => {
    await window.electronAPI.updateSalesperson(sp.id, { name: sp.name, phone: sp.phone, commission_rate: sp.commission_rate, is_active: sp.is_active ? 0 : 1 });
    loadData();
  };

  return (
    <div>
      <div className="search-filter-bar">
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({ name: '', phone: '', commission_rate: 2.0 }); setShowModal(true); }}>
          <BsPlus /> Add Salesperson
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr><th>Name</th><th>Phone</th><th>Commission Rate</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {salespersons.map(sp => (
              <tr key={sp.id}>
                <td style={{ fontWeight: 600 }}>{sp.name}</td>
                <td>{sp.phone || '-'}</td>
                <td>{sp.commission_rate}%</td>
                <td><span className={`badge ${sp.is_active ? 'badge-success' : 'badge-danger'}`} style={{ cursor: 'pointer' }} onClick={() => toggleActive(sp)}>{sp.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => { setEditing(sp); setForm({ name: sp.name, phone: sp.phone || '', commission_rate: sp.commission_rate }); setShowModal(true); }}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(sp.id)}><BsTrash /></button>
                  </div>
                </td>
              </tr>
            ))}
            {salespersons.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No salespersons added yet</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editing ? 'Edit Salesperson' : 'Add Salesperson'}</h3><button className="modal-close" onClick={() => setShowModal(false)}>x</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Name *</label><input type="text" className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
              <div className="form-group"><label>Phone</label><input type="text" className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="form-group"><label>Commission Rate (%)</label><input type="number" className="form-input" value={form.commission_rate} onChange={e => setForm({ ...form, commission_rate: parseFloat(e.target.value) || 0 })} step="0.5" min="0" max="50" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>{editing ? 'Update' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
