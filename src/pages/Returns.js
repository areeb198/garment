import React, { useState, useEffect } from 'react';
import { BsArrowReturnLeft, BsSearch } from 'react-icons/bs';

export default function Returns() {
  const [returns, setReturns] = useState([]);
  const [bills, setBills] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [variants, setVariants] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [billItems, setBillItems] = useState([]);
  const [form, setForm] = useState({ original_bill_id: '', variant_id: '', quantity: 1, reason: '', create_credit: true });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setReturns(await window.electronAPI.getReturns());
    setBills(await window.electronAPI.getBills({ limit: 50 }));
    setCustomers(await window.electronAPI.getCustomers());
    setVariants(await window.electronAPI.getAllVariants());
  };

  const handleSelectBill = async (billId) => {
    if (!billId) { setSelectedBill(null); setBillItems([]); setForm(prev => ({ ...prev, original_bill_id: '', variant_id: '' })); return; }
    const numId = parseInt(billId);
    const bill = await window.electronAPI.getBillById(numId);
    const items = await window.electronAPI.getBillItems(numId);
    setSelectedBill(bill);
    setBillItems(items || []);
    setForm(prev => ({ ...prev, original_bill_id: numId, variant_id: '', customer_id: bill?.customer_id }));
  };

  const handleReturn = async () => {
    if (!form.original_bill_id || !form.variant_id || !form.quantity || form.quantity < 1) {
      alert('Please select a bill, item to return, and valid quantity');
      return;
    }

    const item = billItems.find(i => i.variant_id === parseInt(form.variant_id));
    const variant = variants.find(v => v.id === parseInt(form.variant_id));
    const refundAmount = item ? (item.unit_price * form.quantity) : 0;

    const returnData = {
      original_bill_id: parseInt(form.original_bill_id),
      customer_id: selectedBill?.customer_id || null,
      variant_id: parseInt(form.variant_id),
      quantity: parseInt(form.quantity),
      reason: form.reason,
      refund_amount: refundAmount,
      create_credit: form.create_credit
    };

    await window.electronAPI.createReturn(returnData);
    setShowModal(false);
    setForm({ original_bill_id: '', variant_id: '', quantity: 1, reason: '', create_credit: true });
    setSelectedBill(null);
    setBillItems([]);
    loadData();
  };

  return (
    <div>
      <div className="search-filter-bar">
        <button className="btn btn-primary" onClick={() => { setShowModal(true); setForm({ original_bill_id: '', variant_id: '', quantity: 1, reason: '', create_credit: true }); setSelectedBill(null); setBillItems([]); }}><BsArrowReturnLeft /> Process Return / Exchange</button>
      </div>

      <div className="table-container">
        <div className="table-header"><h3>Return History</h3></div>
        <table>
          <thead>
            <tr><th>Return #</th><th>Bill #</th><th>Customer</th><th>Product</th><th>Size/Color</th><th>Qty</th><th>Refund</th><th>Date</th></tr>
          </thead>
          <tbody>
            {returns.map(r => (
              <tr key={r.id}>
                <td><span className="badge badge-warning">{r.return_number}</span></td>
                <td>{r.bill_number}</td>
                <td>{r.customer_name || 'Walk-in'}</td>
                <td>{r.product_name}</td>
                <td>{r.color} / {r.size}</td>
                <td>{r.quantity}</td>
                <td style={{ color: 'var(--warning)', fontWeight: 600 }}>Rs. {r.refund_amount?.toLocaleString()}</td>
                <td style={{ color: 'var(--text-muted)' }}>{new Date(r.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {returns.length === 0 && <tr><td colSpan="8" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No returns processed yet</td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header"><h3>Process Return / Exchange</h3><button className="modal-close" onClick={() => setShowModal(false)}>x</button></div>
            <div className="modal-body">
              <div className="form-group">
                <label>Original Bill *</label>
                <select className="form-input" value={form.original_bill_id} onChange={e => handleSelectBill(e.target.value)}>
                  <option value="">Select Bill</option>
                  {bills.map(b => <option key={b.id} value={b.id}>{b.bill_number} - Rs. {b.total} ({new Date(b.created_at).toLocaleDateString()})</option>)}
                </select>
              </div>

              {selectedBill && (
                <>
                  <div style={{ background: 'var(--dark-3)', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 12 }}>
                    <strong>Bill: {selectedBill.bill_number}</strong> | Customer: {selectedBill.customer_name || 'Walk-in'} | Total: Rs. {selectedBill.total}
                  </div>

                  <div className="form-group">
                    <label>Select Item to Return *</label>
                    {billItems.length > 0 ? (
                      <select className="form-input" value={form.variant_id} onChange={e => setForm({ ...form, variant_id: e.target.value })}>
                        <option value="">Select Item</option>
                        {billItems.map(i => <option key={i.variant_id} value={i.variant_id}>{i.product_name} ({i.color}/{i.size}) x {i.quantity} - Rs. {i.unit_price} each</option>)}
                      </select>
                    ) : (
                      <div style={{ padding: 12, background: 'var(--dark-3)', borderRadius: 8, color: 'var(--text-muted)', fontSize: 12 }}>No items found in this bill.</div>
                    )}
                  </div>
                </>
              )}

              <div className="form-row">
                <div className="form-group"><label>Return Quantity *</label><input type="number" className="form-input" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} min={1} /></div>
                <div className="form-group">
                  <label>Reason</label>
                  <select className="form-input" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>
                    <option value="">Select Reason</option>
                    <option value="Size issue">Size Issue</option>
                    <option value="Color issue">Color Issue</option>
                    <option value="Defective">Defective Product</option>
                    <option value="Not as described">Not as Described</option>
                    <option value="Customer changed mind">Customer Changed Mind</option>
                  </select>
                </div>
              </div>

              {form.variant_id && (
                <div className="form-group">
                  <label>
                    <input type="checkbox" checked={form.create_credit} onChange={e => setForm({ ...form, create_credit: e.target.checked })} style={{ marginRight: 8 }} />
                    Issue Credit Note instead of cash refund
                  </label>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                    Customer can use credit on next purchase
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleReturn}>Process Return</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
