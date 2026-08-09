import React, { useState, useEffect } from 'react';
import { BsPlus, BsTrash, BsBoxSeam, BsGrid3X3 } from 'react-icons/bs';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showVariantModal, setShowVariantModal] = useState(false);
  const [showMatrixModal, setShowMatrixModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productVariants, setProductVariants] = useState([]);

  const [form, setForm] = useState({ name: '', category_id: '', brand_id: '', design_code: '', cost_price: '', selling_price: '', image_path: '' });
  const [variantForm, setVariantForm] = useState({ color: '', size: '', quantity: 0, cost_price: '', selling_price: '' });
  const [matrixColors, setMatrixColors] = useState('');
  const [matrixSizes, setMatrixSizes] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setProducts(await window.electronAPI.getProducts());
    setCategories(await window.electronAPI.getCategories());
    setBrands(await window.electronAPI.getBrands());
  };

  const handleSaveProduct = async () => {
    if (!form.name) { alert('Product name is required'); return; }
    try {
      if (editingProduct) {
        await window.electronAPI.updateProduct(editingProduct.id, form);
      } else {
        await window.electronAPI.addProduct(form);
      }
      setShowModal(false);
      setEditingProduct(null);
      setForm({ name: '', category_id: '', brand_id: '', design_code: '', cost_price: '', selling_price: '', image_path: '' });
      loadData();
    } catch (err) { alert('Error: ' + err.message); }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Delete this product and all its variants?')) {
      await window.electronAPI.deleteProduct(id);
      loadData();
    }
  };

  const handlePickImage = async () => {
    const imagePath = await window.electronAPI.pickImage();
    if (imagePath) {
      setForm({ ...form, image_path: imagePath });
    }
  };

  const handleGenerateVariants = async () => {
    if (!matrixColors.trim() || !matrixSizes.trim()) { alert('Enter colors and sizes'); return; }
    const colors = matrixColors.split(',').map(c => c.trim()).filter(Boolean);
    const sizes = matrixSizes.split(',').map(s => s.trim()).filter(Boolean);
    const result = await window.electronAPI.generateVariants(selectedProduct.id, colors, sizes);
    alert(`Generated ${result.created} new variants!`);
    setShowMatrixModal(false);
    setMatrixColors('');
    setMatrixSizes('');
    viewVariants(selectedProduct);
  };

  const viewVariants = async (product) => {
    setSelectedProduct(product);
    const v = await window.electronAPI.getVariants(product.id);
    setProductVariants(v);
    setShowVariantModal(true);
  };

  const handleSaveVariant = async () => {
    const sku = `${selectedProduct.design_code || selectedProduct.name.substring(0, 3).toUpperCase()}-${variantForm.color.substring(0, 3).toUpperCase()}-${variantForm.size}`;
    const barcode = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    await window.electronAPI.addVariant({
      product_id: selectedProduct.id,
      sku, barcode, ...variantForm,
      cost_price: variantForm.cost_price || selectedProduct.cost_price,
      selling_price: variantForm.selling_price || selectedProduct.selling_price
    });
    viewVariants(selectedProduct);
    setVariantForm({ color: '', size: '', quantity: 0, cost_price: '', selling_price: '' });
  };

  const handleDeleteVariant = async (id) => {
    if (window.confirm('Delete this variant?')) {
      await window.electronAPI.deleteVariant(id);
      viewVariants(selectedProduct);
    }
  };

  const filteredProducts = products.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.design_code?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory && p.category_id !== parseInt(filterCategory)) return false;
    return true;
  });

  return (
    <div>
      <div className="search-filter-bar">
        <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1 }} />
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn btn-primary" onClick={() => { setEditingProduct(null); setForm({ name: '', category_id: '', brand_id: '', design_code: '', cost_price: '', selling_price: '', image_path: '' }); setShowModal(true); }}>
          <BsPlus /> Add Product
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Design Code</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Brand</th>
              <th>Cost Price</th>
              <th>Sell Price</th>
              <th>Variants</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => (
              <tr key={p.id}>
                <td>
                  {p.image_path ? (
                    <img src={`file:///${p.image_path.replace(/\\/g, '/')}`} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--card-border)' }} onError={(e) => { e.target.style.display = 'none'; }} />
                  ) : (
                    <div style={{ width: 40, height: 40, borderRadius: 6, background: 'var(--dark-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: 'var(--text-dim)' }}>N/A</div>
                  )}
                </td>
                <td><span className="badge badge-purple">{p.design_code || 'N/A'}</span></td>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{p.category_name || '-'}</td>
                <td>{p.brand_name || '-'}</td>
                <td>Rs. {p.cost_price?.toLocaleString()}</td>
                <td style={{ color: 'var(--success)', fontWeight: 600 }}>Rs. {p.selling_price?.toLocaleString()}</td>
                <td>{p.variant_count}</td>
                <td>
                  <span className={`badge ${p.total_stock > 10 ? 'badge-success' : p.total_stock > 0 ? 'badge-warning' : 'badge-danger'}`}>
                    {p.total_stock}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-outline" onClick={() => viewVariants(p)}><BsGrid3X3 /> Variants</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => { setEditingProduct(p); setForm({ name: p.name, category_id: p.category_id, brand_id: p.brand_id, design_code: p.design_code, cost_price: p.cost_price, selling_price: p.selling_price, image_path: p.image_path || '' }); setShowModal(true); }}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteProduct(p.id)}><BsTrash /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredProducts.length === 0 && <div className="empty-state"><BsBoxSeam /><h3>No products found</h3><p>Add your first product to get started</p></div>}
      </div>

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>x</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Product Name *</label>
                <input type="text" className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g., Premium Denim Jacket" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Design Code</label>
                  <input type="text" className="form-input" value={form.design_code} onChange={e => setForm({ ...form, design_code: e.target.value })} placeholder="e.g., DJ-001" />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select className="form-input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Brand</label>
                <select className="form-input" value={form.brand_id} onChange={e => setForm({ ...form, brand_id: e.target.value })}>
                  <option value="">Select Brand</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Cost Price (Rs.)</label>
                  <input type="number" className="form-input" value={form.cost_price} onChange={e => setForm({ ...form, cost_price: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Selling Price (Rs.)</label>
                  <input type="number" className="form-input" value={form.selling_price} onChange={e => setForm({ ...form, selling_price: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Product Image</label>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input type="text" className="form-input" value={form.image_path} onChange={e => setForm({ ...form, image_path: e.target.value })} placeholder="Image path (or pick a file)" readOnly style={{ flex: 1 }} />
                      <button type="button" className="btn btn-outline" onClick={handlePickImage}>Browse</button>
                      {form.image_path && (
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setForm({ ...form, image_path: '' })}>Remove</button>
                      )}
                    </div>
                  </div>
                  <div style={{ width: 90, height: 90, borderRadius: 10, border: '2px dashed var(--card-border)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--dark-3)', flexShrink: 0 }}>
                    {form.image_path ? (
                      <img src={`file:///${form.image_path.replace(/\\/g, '/')}`} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: 10, color: 'var(--text-dim)', textAlign: 'center' }}>No Image</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveProduct}>{editingProduct ? 'Update' : 'Save Product'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Variants Modal */}
      {showVariantModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowVariantModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 800 }}>
            <div className="modal-header">
              <h3>Variants: {selectedProduct.name}</h3>
              <button className="modal-close" onClick={() => setShowVariantModal(false)}>x</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <button className="btn btn-primary" onClick={() => setShowMatrixModal(true)}>
                  <BsGrid3X3 /> Generate Matrix
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 80px 100px 100px 80px 80px', gap: 6, marginBottom: 12 }}>
                <input className="form-input" placeholder="Color" value={variantForm.color} onChange={e => setVariantForm({ ...variantForm, color: e.target.value })} />
                <input className="form-input" placeholder="Size" value={variantForm.size} onChange={e => setVariantForm({ ...variantForm, size: e.target.value })} />
                <input className="form-input" type="number" placeholder="Qty" value={variantForm.quantity} onChange={e => setVariantForm({ ...variantForm, quantity: parseInt(e.target.value) || 0 })} />
                <input className="form-input" type="number" placeholder="Cost" value={variantForm.cost_price} onChange={e => setVariantForm({ ...variantForm, cost_price: e.target.value })} />
                <input className="form-input" type="number" placeholder="Price" value={variantForm.selling_price} onChange={e => setVariantForm({ ...variantForm, selling_price: e.target.value })} />
                <button className="btn btn-sm btn-success" onClick={handleSaveVariant} style={{ gridColumn: 'span 2' }}>Add Variant</button>
                <div></div>
              </div>

              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>SKU</th><th>Barcode</th><th>Color</th><th>Size</th><th>Stock</th><th>Price</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {productVariants.map(v => (
                    <tr key={v.id}>
                      <td style={{ fontSize: 11 }}>{v.sku}</td>
                      <td style={{ fontSize: 11 }}>{v.barcode}</td>
                      <td><span className="badge badge-info">{v.color}</span></td>
                      <td><span className="badge badge-purple">{v.size}</span></td>
                      <td><span className={`badge ${v.quantity > 5 ? 'badge-success' : v.quantity > 0 ? 'badge-warning' : 'badge-danger'}`}>{v.quantity}</span></td>
                      <td>Rs. {v.selling_price}</td>
                      <td><button className="btn btn-sm btn-danger" onClick={() => handleDeleteVariant(v.id)}><BsTrash /></button></td>
                    </tr>
                  ))}
                  {productVariants.length === 0 && (
                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>No variants. Add manually or generate matrix.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Matrix Generation Modal */}
      {showMatrixModal && (
        <div className="modal-overlay" onClick={() => setShowMatrixModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h3>Generate Variant Matrix</h3>
              <button className="modal-close" onClick={() => setShowMatrixModal(false)}>x</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                Enter colors and sizes separated by commas. The system will auto-generate all combinations.
              </p>
              <div className="form-group">
                <label>Colors (comma separated)</label>
                <input type="text" className="form-input" value={matrixColors} onChange={e => setMatrixColors(e.target.value)} placeholder="e.g., Blue, Black, White, Red" />
              </div>
              <div className="form-group">
                <label>Sizes (comma separated)</label>
                <input type="text" className="form-input" value={matrixSizes} onChange={e => setMatrixSizes(e.target.value)} placeholder="e.g., S, M, L, XL" />
              </div>
              <div style={{ background: 'var(--dark-3)', borderRadius: 8, padding: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                Preview: {matrixColors && matrixSizes ?
                  `${matrixColors.split(',').filter(Boolean).length} colors x ${matrixSizes.split(',').filter(Boolean).length} sizes = ${matrixColors.split(',').filter(Boolean).length * matrixSizes.split(',').filter(Boolean).length} variants`
                  : 'Enter colors and sizes to preview'}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowMatrixModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleGenerateVariants}>Generate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
