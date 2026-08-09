import React, { useState, useEffect, useRef } from 'react';
import { BsSearch, BsCart3, BsTrash, BsPrinter, BsX, BsPause, BsPerson, BsPlus } from 'react-icons/bs';

export default function POS() {
  const [variants, setVariants] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [customers, setCustomers] = useState([]);
  const [salespersons, setSalespersons] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedSalesperson, setSelectedSalesperson] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState('amount');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashAmount, setCashAmount] = useState(0);
  const [cardAmount, setCardAmount] = useState(0);
  const [mobileAmount, setMobileAmount] = useState(0);
  const [notes, setNotes] = useState('');
  const [holdBills, setHoldBills] = useState([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReceipt, setShowReceipt] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [creditNoteId, setCreditNoteId] = useState(null);
  const [creditNotes, setCreditNotes] = useState([]);
  const barcodeRef = useRef(null);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '', address: '' });
  const [shopSettings, setShopSettings] = useState({});

  useEffect(() => {
    loadData();
    if (barcodeRef.current) barcodeRef.current.focus();
  }, []);

  const loadData = async () => {
    const v = await window.electronAPI.getAllVariants();
    setVariants(v.filter(vi => vi.quantity > 0));
    const c = await window.electronAPI.getCustomers();
    setCustomers(c);
    const s = await window.electronAPI.getSalespersons();
    setSalespersons(s.filter(sp => sp.is_active));
    const settings = await window.electronAPI.getSettings();
    setShopSettings(settings);
  };

  const handleBarcodeScan = async (e) => {
    if (e.key === 'Enter' && barcodeInput.trim()) {
      const variant = await window.electronAPI.searchVariantByBarcode(barcodeInput.trim());
      if (variant && variant.quantity > 0) {
        addToCart(variant);
        setBarcodeInput('');
      } else {
        alert('Product not found or out of stock!');
        setBarcodeInput('');
      }
    }
  };

  const addToCart = (variant) => {
    setCart(prev => {
      const existing = prev.find(c => c.variant_id === variant.id);
      if (existing) {
        if (existing.quantity >= variant.quantity) {
          alert('Not enough stock!');
          return prev;
        }
        return prev.map(c => c.variant_id === variant.id ? { ...c, quantity: c.quantity + 1, total: (c.quantity + 1) * c.unit_price } : c);
      }
      return [...prev, {
        variant_id: variant.id,
        product_name: variant.product_name,
        color: variant.color,
        size: variant.size,
        unit_price: variant.selling_price,
        quantity: 1,
        max_quantity: variant.quantity,
        discount: 0,
        total: variant.selling_price,
        brand_name: variant.brand_name
      }];
    });
  };

  const updateCartQty = (variantId, delta) => {
    setCart(prev => prev.map(c => {
      if (c.variant_id === variantId) {
        const newQty = c.quantity + delta;
        if (newQty <= 0) return null;
        if (newQty > c.max_quantity) { alert('Not enough stock!'); return c; }
        return { ...c, quantity: newQty, total: newQty * c.unit_price };
      }
      return c;
    }).filter(Boolean));
  };

  const removeFromCart = (variantId) => {
    setCart(prev => prev.filter(c => c.variant_id !== variantId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const totalDiscount = discountType === 'percent' ? subtotal * (discount / 100) : discount;
  const grandTotal = Math.max(0, subtotal - totalDiscount - couponDiscount);

  const handleHoldBill = () => {
    if (cart.length === 0) return;
    setHoldBills(prev => [...prev, {
      id: Date.now(),
      cart: [...cart],
      customer: selectedCustomer,
      salesperson: selectedSalesperson,
      discount, discountType, subtotal, couponDiscount, appliedCoupon
    }]);
    resetBill();
  };

  const handleRecallBill = (hold) => {
    setCart(hold.cart);
    setSelectedCustomer(hold.customer);
    setSelectedSalesperson(hold.salesperson);
    setDiscount(hold.discount);
    setDiscountType(hold.discountType);
    setCouponDiscount(hold.couponDiscount);
    setAppliedCoupon(hold.appliedCoupon);
    setHoldBills(prev => prev.filter(h => h.id !== hold.id));
  };

  const resetBill = () => {
    setCart([]);
    setSelectedCustomer(null);
    setDiscount(0);
    setDiscountType('amount');
    setCouponCode('');
    setCouponDiscount(0);
    setAppliedCoupon(null);
    setCreditNoteId(null);
    setCreditNotes([]);
    setNotes('');
    setPaymentMethod('cash');
    setCashAmount(0);
    setCardAmount(0);
    setMobileAmount(0);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    const result = await window.electronAPI.validateCoupon(couponCode.trim(), grandTotal);
    if (result.valid) {
      setCouponDiscount(result.discount);
      setAppliedCoupon(result.coupon);
      alert(`Coupon applied! Discount: Rs. ${result.discount}`);
    } else {
      alert(result.error);
    }
  };

  const handleSelectCustomer = async (phone) => {
    if (!phone) { setSelectedCustomer(null); setCreditNotes([]); return; }
    let customer = customers.find(c => c.phone === phone);
    if (!customer) {
      customer = await window.electronAPI.getCustomerByPhone(phone);
    }
    if (customer) {
      setSelectedCustomer(customer);
      const cn = await window.electronAPI.getCreditNotes(customer.id);
      setCreditNotes(cn);
    }
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) { alert('Cart is empty!'); return; }

    let totalPaid = 0;
    if (paymentMethod === 'cash') totalPaid = cashAmount || grandTotal;
    else if (paymentMethod === 'card') totalPaid = cardAmount || grandTotal;
    else if (paymentMethod === 'mobile') totalPaid = mobileAmount || grandTotal;
    else if (paymentMethod === 'split') totalPaid = cashAmount + cardAmount + mobileAmount;

    const billData = {
      customer_id: selectedCustomer?.id || null,
      salesperson_id: selectedSalesperson?.id || null,
      items: cart.map(c => ({
        variant_id: c.variant_id,
        product_name: c.product_name,
        color: c.color,
        size: c.size,
        quantity: c.quantity,
        unit_price: c.unit_price,
        discount: c.discount,
        total: c.total
      })),
      subtotal,
      discount_amount: totalDiscount,
      discount_type: discount > 0 ? discountType : null,
      tax_amount: 0,
      total: grandTotal,
      paid_amount: totalPaid,
      payment_method: paymentMethod,
      payment_details: paymentMethod === 'split' ? JSON.stringify({ cash: cashAmount, card: cardAmount, mobile: mobileAmount }) : null,
      notes,
      credit_note_id: creditNoteId,
      coupon_id: appliedCoupon?.id || null
    };

    try {
      const result = await window.electronAPI.createBill(billData);
      setShowPaymentModal(false);
      setShowReceipt({ ...billData, bill_number: result.bill_number, id: result.id });
      resetBill();
      loadData();
    } catch (err) {
      alert('Error creating bill: ' + err.message);
    }
  };

  const filteredVariants = variants.filter(v =>
    v.product_name?.toLowerCase().includes(search.toLowerCase()) ||
    v.color?.toLowerCase().includes(search.toLowerCase()) ||
    v.barcode?.includes(search) ||
    v.sku?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pos-layout">
      <div className="pos-products">
        <div className="pos-search-bar">
          <input
            ref={barcodeRef}
            type="text"
            className="form-input"
            placeholder="Scan barcode or type to search..."
            value={barcodeInput || search}
            onChange={(e) => { setBarcodeInput(e.target.value); setSearch(e.target.value); }}
            onKeyDown={handleBarcodeScan}
            style={{ fontSize: 15, padding: '12px 16px' }}
          />
        </div>

        <div className="pos-product-grid">
          {filteredVariants.map(v => (
            <div key={v.id} className="pos-product-card" onClick={() => addToCart(v)}>
              <div className="product-name">{v.product_name}</div>
              <div className="product-detail">{v.color} | {v.size} {v.brand_name ? `| ${v.brand_name}` : ''}</div>
              <div className="product-price">Rs. {v.selling_price?.toLocaleString()}</div>
              <div className="product-stock">Stock: {v.quantity} | SKU: {v.sku}</div>
            </div>
          ))}
          {filteredVariants.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <BsSearch style={{ fontSize: 32, opacity: 0.3 }} />
              <h3>No products found</h3>
              <p>Scan a barcode or search by name/color</p>
            </div>
          )}
        </div>
      </div>

      <div className="pos-cart">
        <div className="cart-header">
          <h3><BsCart3 /> Cart ({cart.length})</h3>
          <button className="btn btn-sm btn-secondary" onClick={resetBill}>Clear</button>
        </div>

        <div style={{ padding: '12px', display: 'flex', gap: 8 }}>
          <select className="form-input" style={{ flex: 1 }} value={selectedCustomer?.id || ''} onChange={(e) => {
            const c = customers.find(cu => cu.id === parseInt(e.target.value));
            handleSelectCustomer(c?.phone);
          }}>
            <option value="">Walk-in Customer</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone || 'No phone'})</option>)}
          </select>
          <button className="btn btn-sm btn-outline" onClick={() => setShowCustomerModal(true)}><BsPlus /></button>
        </div>

        <div style={{ padding: '0 12px 8px' }}>
          <select className="form-input" value={selectedSalesperson?.id || ''} onChange={(e) => {
            const s = salespersons.find(sp => sp.id === parseInt(e.target.value));
            setSelectedSalesperson(s || null);
          }}>
            <option value="">Select Salesperson</option>
            {salespersons.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="empty-state">
              <BsCart3 style={{ fontSize: 32 }} />
              <h3>Cart is empty</h3>
              <p>Scan or click products to add</p>
            </div>
          ) : cart.map(item => (
            <div key={item.variant_id} className="cart-item">
              <div className="cart-item-info">
                <div className="name">{item.product_name}</div>
                <div className="detail">{item.color} / {item.size}</div>
              </div>
              <div className="cart-item-qty">
                <button onClick={() => updateCartQty(item.variant_id, -1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateCartQty(item.variant_id, 1)}>+</button>
              </div>
              <div className="cart-item-price">Rs. {item.total?.toLocaleString()}</div>
              <button className="cart-item-remove" onClick={() => removeFromCart(item.variant_id)}><BsX /></button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            <input type="text" className="form-input" placeholder="Coupon code" value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)} style={{ flex: 1, fontSize: 11 }} />
            <button className="btn btn-sm btn-outline" onClick={handleApplyCoupon}>Apply</button>
          </div>

          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span>Rs. {subtotal.toLocaleString()}</span>
          </div>
          <div className="cart-summary-row">
            <span>Discount</span>
            <span style={{ color: 'var(--danger-light)' }}>- Rs. {totalDiscount.toLocaleString()}</span>
          </div>
          {couponDiscount > 0 && (
            <div className="cart-summary-row">
              <span>Coupon ({appliedCoupon?.code})</span>
              <span style={{ color: 'var(--danger-light)' }}>- Rs. {couponDiscount.toLocaleString()}</span>
            </div>
          )}
          <div className="cart-summary-row total">
            <span>TOTAL</span>
            <span>Rs. {grandTotal.toLocaleString()}</span>
          </div>
        </div>

        <div className="cart-actions">
          <button className="btn btn-secondary" onClick={handleHoldBill} disabled={cart.length === 0}>
            <BsPause /> Hold
          </button>
          <button className="btn btn-primary btn-lg" onClick={() => { if (cart.length > 0) setShowPaymentModal(true); }} style={{ flex: 2 }}>
            <BsCart3 /> Pay
          </button>
        </div>

        {holdBills.length > 0 && (
          <div style={{ padding: '8px 12px', borderTop: '1px solid var(--card-border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>HELD BILLS ({holdBills.length})</div>
            <div className="hold-bills-list">
              {holdBills.map(h => (
                <div key={h.id} className="hold-bill-card">
                  <div className="info">
                    <strong>{h.cart.length} items</strong> | Rs. {h.subtotal.toLocaleString()}
                  </div>
                  <button className="btn btn-sm btn-warning" style={{ background: 'var(--warning)', color: '#000' }}
                    onClick={() => handleRecallBill(h)}>Recall</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h3>Complete Payment</h3>
              <button className="modal-close" onClick={() => setShowPaymentModal(false)}><BsX /></button>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--success)' }}>Rs. {grandTotal.toLocaleString()}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Amount Due</div>
              </div>

              <div className="form-group">
                <label>Payment Method</label>
                <select className="form-input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="mobile">JazzCash / Easypaisa</option>
                  <option value="split">Split Payment</option>
                </select>
              </div>

              {paymentMethod === 'cash' && (
                <div className="form-group">
                  <label>Cash Amount</label>
                  <input type="number" className="form-input" value={cashAmount} onChange={(e) => setCashAmount(Number(e.target.value))} placeholder={grandTotal} />
                  {cashAmount >= grandTotal && (
                    <div style={{ fontSize: 12, color: 'var(--success)', marginTop: 4 }}>
                      Change: Rs. {(cashAmount - grandTotal).toLocaleString()}
                    </div>
                  )}
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="form-group">
                  <label>Card Amount</label>
                  <input type="number" className="form-input" value={cardAmount} onChange={(e) => setCardAmount(Number(e.target.value))} placeholder={grandTotal} />
                </div>
              )}

              {paymentMethod === 'mobile' && (
                <div className="form-group">
                  <label>Mobile Payment Amount</label>
                  <input type="number" className="form-input" value={mobileAmount} onChange={(e) => setMobileAmount(Number(e.target.value))} placeholder={grandTotal} />
                </div>
              )}

              {paymentMethod === 'split' && (
                <>
                  <div className="form-group">
                    <label>Cash Amount</label>
                    <input type="number" className="form-input" value={cashAmount} onChange={(e) => setCashAmount(Number(e.target.value))} />
                  </div>
                  <div className="form-group">
                    <label>Card Amount</label>
                    <input type="number" className="form-input" value={cardAmount} onChange={(e) => setCardAmount(Number(e.target.value))} />
                  </div>
                  <div className="form-group">
                    <label>Mobile Amount</label>
                    <input type="number" className="form-input" value={mobileAmount} onChange={(e) => setMobileAmount(Number(e.target.value))} />
                  </div>
                  <div style={{ fontSize: 12, color: (cashAmount + cardAmount + mobileAmount) >= grandTotal ? 'var(--success)' : 'var(--danger-light)' }}>
                    Total paid: Rs. {(cashAmount + cardAmount + mobileAmount).toLocaleString()}
                  </div>
                </>
              )}

              {selectedCustomer && creditNotes.length > 0 && (
                <div className="form-group">
                  <label>Use Credit Note</label>
                  <select className="form-input" value={creditNoteId || ''} onChange={(e) => setCreditNoteId(Number(e.target.value) || null)}>
                    <option value="">Don't use credit</option>
                    {creditNotes.map(cn => (
                      <option key={cn.id} value={cn.id}>{cn.note_number} - Rs. {cn.amount}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label>Notes</label>
                <input type="text" className="form-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional note..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>Cancel</button>
              <button className="btn btn-success btn-lg" onClick={handleCompleteSale}>
                <BsPrinter /> Complete Sale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Customer Modal */}
      {showCustomerModal && (
        <div className="modal-overlay" onClick={() => setShowCustomerModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Customer</h3>
              <button className="modal-close" onClick={() => setShowCustomerModal(false)}><BsX /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Name *</label>
                <input type="text" className="form-input" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input type="text" className="form-input" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" className="form-input" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowCustomerModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={async () => {
                if (!newCustomer.name) { alert('Name is required'); return; }
                await window.electronAPI.addCustomer(newCustomer);
                setShowCustomerModal(false);
                setNewCustomer({ name: '', phone: '', email: '', address: '' });
                loadData();
              }}>Save Customer</button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && (
        <div className="modal-overlay" onClick={() => setShowReceipt(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-header" style={{ background: 'var(--success)', color: 'white' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BsPrinter style={{ fontSize: 20 }} />
                <div>
                  <h3 style={{ margin: 0, color: 'white' }}>Sale Complete!</h3>
                  <span style={{ fontSize: 11, opacity: 0.8 }}>{showReceipt.bill_number}</span>
                </div>
              </div>
              <button className="modal-close" onClick={() => setShowReceipt(null)} style={{ color: 'white' }}>x</button>
            </div>

            <div className="modal-body print-area" id="print-receipt" style={{ padding: 0 }}>
              <div style={{ background: 'white', color: '#1a1a1a', margin: 16, borderRadius: 12, overflow: 'hidden', fontFamily: "'Segoe UI', Arial, sans-serif" }}>

                {/* Header */}
                <div style={{ background: 'linear-gradient(135deg, #1a1a3e, #2d2d6e)', color: 'white', padding: '20px 20px 16px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 1 }}>{shopSettings.shop_name || 'GARMENTS SHOP'}</div>
                  {shopSettings.shop_phone && <div style={{ fontSize: 11, marginTop: 4, opacity: 0.8 }}>{shopSettings.shop_phone}</div>}
                  {shopSettings.shop_address && <div style={{ fontSize: 11, opacity: 0.7 }}>{shopSettings.shop_address}</div>}
                </div>

                {/* Bill Info */}
                <div style={{ padding: '12px 20px', borderBottom: '2px dashed #e0e0e0', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#555' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#1a1a1a', fontSize: 13 }}>Invoice</div>
                    <div>{showReceipt.bill_number}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: '#1a1a1a', fontSize: 13 }}>{new Date().toLocaleDateString('en-PK')}</div>
                    <div>{new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>

                {/* Customer */}
                {selectedCustomer && (
                  <div style={{ padding: '10px 20px', borderBottom: '1px solid #f0f0f0', fontSize: 12, background: '#fafafa' }}>
                    <span style={{ color: '#888' }}>Customer: </span>
                    <span style={{ fontWeight: 600, color: '#1a1a1a' }}>{selectedCustomer.name}</span>
                    {selectedCustomer.phone && <span style={{ color: '#888' }}> ({selectedCustomer.phone})</span>}
                  </div>
                )}

                {/* Items Header */}
                <div style={{ padding: '10px 20px 6px', display: 'flex', fontSize: 10, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  <div style={{ flex: 2 }}>Item</div>
                  <div style={{ flex: 1, textAlign: 'center' }}>Qty</div>
                  <div style={{ flex: 1, textAlign: 'right' }}>Price</div>
                  <div style={{ flex: 1, textAlign: 'right' }}>Total</div>
                </div>

                {/* Items */}
                <div style={{ padding: '0 20px' }}>
                  {showReceipt.items?.map((item, i) => (
                    <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5', display: 'flex', alignItems: 'center', fontSize: 12 }}>
                      <div style={{ flex: 2 }}>
                        <div style={{ fontWeight: 600, color: '#1a1a1a' }}>{item.product_name}</div>
                        <div style={{ fontSize: 10, color: '#999', marginTop: 2 }}>{item.color} / {item.size}</div>
                      </div>
                      <div style={{ flex: 1, textAlign: 'center', color: '#555' }}>{item.quantity}</div>
                      <div style={{ flex: 1, textAlign: 'right', color: '#555' }}>Rs. {item.unit_price?.toLocaleString()}</div>
                      <div style={{ flex: 1, textAlign: 'right', fontWeight: 600, color: '#1a1a1a' }}>Rs. {item.total?.toLocaleString()}</div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div style={{ padding: '12px 20px', borderTop: '2px dashed #e0e0e0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, color: '#555' }}>
                    <span>Subtotal</span>
                    <span>Rs. {showReceipt.subtotal?.toLocaleString()}</span>
                  </div>
                  {showReceipt.discount_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, color: '#e74c3c' }}>
                      <span>Discount</span>
                      <span>- Rs. {showReceipt.discount_amount?.toLocaleString()}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800, color: '#1a1a1a', padding: '10px 0', borderTop: '2px solid #1a1a1a', marginTop: 4 }}>
                    <span>TOTAL</span>
                    <span style={{ color: '#27ae60' }}>Rs. {showReceipt.total?.toLocaleString()}</span>
                  </div>
                </div>

                {/* Payment */}
                <div style={{ padding: '10px 20px', background: '#f8f9fa', display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: '#888' }}>Payment Method</span>
                  <span style={{ fontWeight: 600, textTransform: 'uppercase', color: '#1a1a1a' }}>{showReceipt.payment_method}</span>
                </div>

                {/* Footer */}
                <div style={{ padding: '16px 20px', textAlign: 'center', borderTop: '1px solid #eee' }}>
                  <div style={{ fontSize: 11, color: '#888', lineHeight: 1.6 }}>
                    {shopSettings.receipt_footer || 'Thank you for shopping with us!'}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 9, color: '#aaa', letterSpacing: 1 }}>Designed by Codex Aure Solutions</div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowReceipt(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => window.print()}><BsPrinter /> Print Invoice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
