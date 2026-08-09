import React, { useState, useEffect } from 'react';
import { BsGear, BsPlus, BsTrash } from 'react-icons/bs';

export default function Settings() {
  const [settings, setSettings] = useState({});
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [activeTab, setActiveTab] = useState('shop');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setSettings(await window.electronAPI.getSettings());
    setCategories(await window.electronAPI.getCategories());
    setBrands(await window.electronAPI.getBrands());
  };

  const handleSaveSettings = async () => {
    await window.electronAPI.updateSettings(settings);
    alert('Settings saved successfully!');
  };

  const handleAddCategory = async () => {
    if (!newCat.trim()) return;
    await window.electronAPI.addCategory(newCat.trim());
    setNewCat('');
    loadData();
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm('Delete this category?')) {
      await window.electronAPI.deleteCategory(id);
      loadData();
    }
  };

  const handleAddBrand = async () => {
    if (!newBrand.trim()) return;
    await window.electronAPI.addBrand(newBrand.trim());
    setNewBrand('');
    loadData();
  };

  const handleDeleteBrand = async (id) => {
    if (window.confirm('Delete this brand?')) {
      await window.electronAPI.deleteBrand(id);
      loadData();
    }
  };

  return (
    <div>
      <div className="tabs">
        <button className={`tab ${activeTab === 'shop' ? 'active' : ''}`} onClick={() => setActiveTab('shop')}><BsGear /> Shop Info</button>
        <button className={`tab ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}><BsGear /> Categories</button>
        <button className={`tab ${activeTab === 'brands' ? 'active' : ''}`} onClick={() => setActiveTab('brands')}><BsGear /> Brands</button>
      </div>

      {activeTab === 'shop' && (
        <div className="table-container">
          <div className="table-header"><h3>Shop Information</h3></div>
          <div style={{ padding: 24 }}>
            <div className="form-row">
              <div className="form-group"><label>Shop Name</label><input type="text" className="form-input" value={settings.shop_name || ''} onChange={e => setSettings({ ...settings, shop_name: e.target.value })} /></div>
              <div className="form-group"><label>Phone</label><input type="text" className="form-input" value={settings.shop_phone || ''} onChange={e => setSettings({ ...settings, shop_phone: e.target.value })} /></div>
            </div>
            <div className="form-group"><label>Address</label><textarea className="form-input" value={settings.shop_address || ''} onChange={e => setSettings({ ...settings, shop_address: e.target.value })} rows={2} /></div>
            <div className="form-row">
              <div className="form-group"><label>Tax Rate (%)</label><input type="number" className="form-input" value={settings.tax_rate || '0'} onChange={e => setSettings({ ...settings, tax_rate: e.target.value })} step="0.5" /></div>
              <div className="form-group"><label>Currency</label><input type="text" className="form-input" value={settings.currency || 'PKR'} onChange={e => setSettings({ ...settings, currency: e.target.value })} /></div>
            </div>
            <div className="form-group"><label>Low Stock Alert Threshold</label><input type="number" className="form-input" value={settings.low_stock_alert || '5'} onChange={e => setSettings({ ...settings, low_stock_alert: e.target.value })} min={1} /></div>
            <div className="form-group"><label>Receipt Footer Message</label><input type="text" className="form-input" value={settings.receipt_footer || ''} onChange={e => setSettings({ ...settings, receipt_footer: e.target.value })} /></div>
            <button className="btn btn-primary btn-lg" onClick={handleSaveSettings} style={{ marginTop: 8 }}>Save Settings</button>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="table-container">
          <div className="table-header"><h3>Product Categories</h3></div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input type="text" className="form-input" placeholder="New category name" value={newCat} onChange={e => setNewCat(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddCategory()} />
              <button className="btn btn-primary" onClick={handleAddCategory}><BsPlus /> Add</button>
            </div>
            <table>
              <thead><tr><th>Category Name</th><th>ID</th><th></th></tr></thead>
              <tbody>
                {categories.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{c.id}</td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => handleDeleteCategory(c.id)}><BsTrash /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'brands' && (
        <div className="table-container">
          <div className="table-header"><h3>Brands</h3></div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input type="text" className="form-input" placeholder="New brand name" value={newBrand} onChange={e => setNewBrand(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddBrand()} />
              <button className="btn btn-primary" onClick={handleAddBrand}><BsPlus /> Add</button>
            </div>
            <table>
              <thead><tr><th>Brand Name</th><th>ID</th><th></th></tr></thead>
              <tbody>
                {brands.map(b => (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 500 }}>{b.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{b.id}</td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => handleDeleteBrand(b.id)}><BsTrash /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
