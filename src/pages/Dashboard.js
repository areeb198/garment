import React, { useState, useEffect } from 'react';
import { BsCart3, BsBoxSeam, BsPeople, BsExclamationTriangle, BsCurrencyDollar, BsGraphUp, BsArrowRight } from 'react-icons/bs';

export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const s = await window.electronAPI.getDashboardStats();
    setStats(s);
    const ls = await window.electronAPI.getLowStockVariants();
    setLowStock(ls);
  };

  if (!stats) return <div className="empty-state"><p>Loading dashboard...</p></div>;

  return (
    <div>
      {lowStock.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(253,203,110,0.08), rgba(214,48,49,0.08))',
          border: '1px solid rgba(253,203,110,0.15)',
          borderRadius: 12, padding: '12px 16px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
          transition: 'all 0.2s',
        }}
          onClick={() => onNavigate('products')}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(253,203,110,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fdcb6e', fontSize: 14 }}>
            <BsExclamationTriangle />
          </div>
          <span style={{ fontSize: 13, color: '#fdcb6e' }}>{lowStock.length} items are running low on stock! Click to view details.</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { value: `Rs. ${stats.today_revenue?.toLocaleString() || 0}`, label: "Today's Revenue", icon: <BsCurrencyDollar />, color: '#00b894', bg: 'rgba(0,184,148,0.12)' },
          { value: stats.today_bills, label: "Today's Bills", icon: <BsCart3 />, color: '#a29bfe', bg: 'rgba(108,92,231,0.12)' },
          { value: `Rs. ${stats.month_revenue?.toLocaleString() || 0}`, label: 'Monthly Revenue', icon: <BsGraphUp />, color: '#74b9ff', bg: 'rgba(116,185,255,0.12)' },
          { value: stats.month_bills, label: 'Monthly Bills', icon: <BsCart3 />, color: '#fdcb6e', bg: 'rgba(253,203,110,0.12)' },
        ].map((item, i) => (
          <div key={i} style={{
            background: 'linear-gradient(135deg, rgba(14,14,48,0.8), rgba(22,22,58,0.6))',
            border: '1px solid rgba(108,92,231,0.08)',
            borderRadius: 14, padding: 20,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, fontSize: 18 }}>
                {item.icon}
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'white', marginBottom: 4 }}>{item.value}</div>
            <div style={{ fontSize: 12, color: '#6666aa', fontWeight: 500 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { value: stats.total_products, label: 'Total Products', icon: <BsBoxSeam />, color: '#00cec9', bg: 'rgba(0,206,201,0.12)' },
          { value: stats.total_customers, label: 'Total Customers', icon: <BsPeople />, color: '#fd79a8', bg: 'rgba(253,121,168,0.12)' },
          { value: stats.low_stock_count, label: 'Low Stock Alerts', icon: <BsExclamationTriangle />, color: '#ff7675', bg: 'rgba(214,48,49,0.12)', onClick: () => onNavigate('products'), clickable: true },
          { value: stats.total_variants, label: 'Total SKUs', icon: <BsBoxSeam />, color: '#a29bfe', bg: 'rgba(108,92,231,0.12)' },
        ].map((item, i) => (
          <div key={i} onClick={item.onClick} style={{
            background: 'linear-gradient(135deg, rgba(14,14,48,0.8), rgba(22,22,58,0.6))',
            border: '1px solid rgba(108,92,231,0.08)',
            borderRadius: 14, padding: 20, cursor: item.clickable ? 'pointer' : 'default',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, fontSize: 18 }}>
                {item.icon}
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'white', marginBottom: 4 }}>{item.value}</div>
            <div style={{ fontSize: 12, color: '#6666aa', fontWeight: 500 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(14,14,48,0.6), rgba(22,22,58,0.4))',
          border: '1px solid rgba(108,92,231,0.08)',
          borderRadius: 14, overflow: 'hidden',
        }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(108,92,231,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>Recent Bills Today</h3>
          </div>
          <table>
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Amount</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_bills?.length > 0 ? stats.recent_bills.map((b, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{b.bill_number}</td>
                  <td style={{ color: '#00b894', fontWeight: 700 }}>Rs. {b.total?.toLocaleString()}</td>
                  <td style={{ color: '#6666aa' }}>{new Date(b.created_at).toLocaleTimeString()}</td>
                </tr>
              )) : (
                <tr><td colSpan="3" style={{ textAlign: 'center', color: '#6666aa', padding: 30, fontSize: 13 }}>No bills today</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, rgba(14,14,48,0.6), rgba(22,22,58,0.4))',
          border: '1px solid rgba(108,92,231,0.08)',
          borderRadius: 14, overflow: 'hidden',
        }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(108,92,231,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>Low Stock Items</h3>
            <button className="btn btn-sm btn-outline" onClick={() => onNavigate('products')} style={{ fontSize: 11, padding: '5px 10px' }}>
              View All <BsArrowRight />
            </button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Color/Size</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.slice(0, 8).map((v, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{v.product_name}</td>
                  <td style={{ color: '#7878aa' }}>{v.color} / {v.size}</td>
                  <td>
                    <span className={`badge ${v.quantity === 0 ? 'badge-danger' : 'badge-warning'}`}>
                      {v.quantity} left
                    </span>
                  </td>
                </tr>
              ))}
              {lowStock.length === 0 && (
                <tr><td colSpan="3" style={{ textAlign: 'center', color: '#6666aa', padding: 30, fontSize: 13 }}>All stock levels OK</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
