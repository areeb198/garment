import React, { useState, useEffect, useRef } from 'react';
import { BsTag, BsPrinter, BsSearch } from 'react-icons/bs';

export default function BarcodePrint() {
  const [products, setProducts] = useState([]);
  const [selectedVariants, setSelectedVariants] = useState([]);
  const [allVariants, setAllVariants] = useState([]);
  const [search, setSearch] = useState('');
  const [printCount, setPrintCount] = useState(1);
  const [printSize, setPrintSize] = useState('small');
  const printRef = useRef();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setProducts(await window.electronAPI.getProducts());
    setAllVariants(await window.electronAPI.getAllVariants());
  };

  const toggleVariant = (variant) => {
    setSelectedVariants(prev => {
      const exists = prev.find(v => v.id === variant.id);
      if (exists) return prev.filter(v => v.id !== variant.id);
      return [...prev, { ...variant, print_qty: printCount }];
    });
  };

  const updatePrintQty = (id, qty) => {
    setSelectedVariants(prev => prev.map(v => v.id === id ? { ...v, print_qty: qty } : v));
  };

  const handlePrint = () => {
    if (selectedVariants.length === 0) { alert('Select items to print'); return; }
    const printContent = generatePrintHTML();
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  const generatePrintHTML = () => {
    let tags = '';
    selectedVariants.forEach(v => {
      for (let i = 0; i < (v.print_qty || 1); i++) {
        const sizeClass = printSize === 'large' ? 'width:50mm;height:30mm;' : printSize === 'medium' ? 'width:40mm;height:25mm;' : 'width:30mm;height:20mm;';
        tags += `
          <div style="${sizeClass}border:1px solid #000;padding:2mm;display:inline-flex;flex-direction:column;justify-content:center;align-items:center;margin:1mm;font-family:monospace;${printSize === 'small' ? 'font-size:7px;' : 'font-size:9px;'}">
            <div style="font-weight:bold;text-align:center;">${v.product_name || 'N/A'}</div>
            <div style="text-align:center;margin:1mm 0;">${v.color} | ${v.size}</div>
            ${v.brand_name ? `<div style="font-size:${printSize === 'small' ? '6px' : '8px'};color:#555;">${v.brand_name}</div>` : ''}
            <div style="font-weight:bold;margin:1mm 0;">Rs. ${v.selling_price}</div>
            <div style="border-top:1px dashed #000;width:100%;padding-top:1mm;text-align:center;">
              ${generateBarcodeText(v.barcode)}
            </div>
            <div style="font-size:${printSize === 'small' ? '5px' : '7px'};">${v.sku}</div>
          </div>
        `;
      }
    });

    return `
      <!DOCTYPE html>
      <html>
      <head><title>Print Tags</title></head>
      <body style="margin:0;padding:5mm;">
        <div style="display:flex;flex-wrap:wrap;">${tags}</div>
      </body>
      </html>
    `;
  };

  const generateBarcodeText = (code) => {
    return `<div style="font-family:monospace;letter-spacing:2px;font-size:10px;">||||| ${code} |||||</div>`;
  };

  const filteredVariants = allVariants.filter(v => {
    if (!search) return true;
    const s = search.toLowerCase();
    return v.product_name?.toLowerCase().includes(s) || v.color?.toLowerCase().includes(s) || v.sku?.toLowerCase().includes(s) || v.barcode?.includes(s);
  });

  return (
    <div>
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon icon-purple"><BsTag /></div>
          <div className="stat-value">{allVariants.length}</div>
          <div className="stat-label">Total SKUs</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon icon-green"><BsTag /></div>
          <div className="stat-value">{selectedVariants.length}</div>
          <div className="stat-label">Selected for Print</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon icon-blue"><BsTag /></div>
          <div className="stat-value">{selectedVariants.reduce((s, v) => s + (v.print_qty || 1), 0)}</div>
          <div className="stat-label">Total Tags</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        <div>
          <div className="search-filter-bar">
            <input type="text" placeholder="Search products, colors, SKUs..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1 }} />
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Product</th>
                  <th>Color</th>
                  <th>Size</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {filteredVariants.map(v => (
                  <tr key={v.id} style={{ cursor: 'pointer', background: selectedVariants.find(sv => sv.id === v.id) ? 'rgba(108,92,231,0.1)' : '' }}
                    onClick={() => toggleVariant(v)}>
                    <td>
                      <input type="checkbox" checked={!!selectedVariants.find(sv => sv.id === v.id)} onChange={() => toggleVariant(v)} />
                    </td>
                    <td style={{ fontWeight: 500 }}>{v.product_name}</td>
                    <td><span className="badge badge-info">{v.color}</span></td>
                    <td><span className="badge badge-purple">{v.size}</span></td>
                    <td style={{ fontSize: 11 }}>{v.sku}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>Rs. {v.selling_price}</td>
                    <td>{v.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="table-container">
            <div className="table-header">
              <h3>Print Settings</h3>
            </div>
            <div style={{ padding: 16 }}>
              <div className="form-group">
                <label>Tag Size</label>
                <select className="form-input" value={printSize} onChange={e => setPrintSize(e.target.value)}>
                  <option value="small">Small (30x20mm)</option>
                  <option value="medium">Medium (40x25mm)</option>
                  <option value="large">Large (50x30mm)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Default Print Qty</label>
                <input type="number" className="form-input" value={printCount} onChange={e => setPrintCount(parseInt(e.target.value) || 1)} min={1} />
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                onClick={handlePrint} disabled={selectedVariants.length === 0}>
                <BsPrinter /> Print {selectedVariants.length} Tags
              </button>
            </div>
          </div>

          {selectedVariants.length > 0 && (
            <div className="table-container" style={{ marginTop: 16 }}>
              <div className="table-header">
                <h3>Selected Items</h3>
              </div>
              <div style={{ padding: 8, maxHeight: 300, overflowY: 'auto' }}>
                {selectedVariants.map(v => (
                  <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: 8, background: 'rgba(0,0,0,0.2)', marginBottom: 4 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{v.product_name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{v.color}/{v.size}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Qty:</span>
                      <input type="number" className="form-input" style={{ width: 50, padding: '4px 6px', fontSize: 11 }} value={v.print_qty || 1}
                        onChange={e => updatePrintQty(v.id, parseInt(e.target.value) || 1)} min={1} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
