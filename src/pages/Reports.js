import React, { useState, useEffect } from 'react';
import { BsBarChart, BsGraphUp, BsExclamationTriangle, BsCurrencyDollar } from 'react-icons/bs';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('sales');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 7) + '-01');
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [salesReport, setSalesReport] = useState([]);
  const [topSelling, setTopSelling] = useState([]);
  const [deadStock, setDeadStock] = useState([]);
  const [profitReport, setProfitReport] = useState(null);
  const [commission, setCommission] = useState([]);

  useEffect(() => { loadReports(); }, []);

  const loadReports = async () => {
    setSalesReport(await window.electronAPI.getSalesReport(startDate, endDate));
    setTopSelling(await window.electronAPI.getTopSelling(10));
    setDeadStock(await window.electronAPI.getDeadStock());
    setProfitReport(await window.electronAPI.getProfitReport(startDate, endDate));
    setCommission(await window.electronAPI.getSalespersonCommission(startDate, endDate));
  };

  const totalSales = salesReport.reduce((s, r) => s + (r.total_sales || 0), 0);
  const totalDiscounts = salesReport.reduce((s, r) => s + (r.total_discounts || 0), 0);
  const totalBills = salesReport.reduce((s, r) => s + (r.bill_count || 0), 0);

  return (
    <div>
      <div className="search-filter-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>From:</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>To:</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          <button className="btn btn-primary" onClick={loadReports}>Load Reports</button>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'sales' ? 'active' : ''}`} onClick={() => setActiveTab('sales')}><BsBarChart /> Sales Report</button>
        <button className={`tab ${activeTab === 'top' ? 'active' : ''}`} onClick={() => setActiveTab('top')}><BsGraphUp /> Top Selling</button>
        <button className={`tab ${activeTab === 'dead' ? 'active' : ''}`} onClick={() => setActiveTab('dead')}><BsExclamationTriangle /> Dead Stock</button>
        <button className={`tab ${activeTab === 'profit' ? 'active' : ''}`} onClick={() => setActiveTab('profit')}><BsCurrencyDollar /> Profitability</button>
        <button className={`tab ${activeTab === 'commission' ? 'active' : ''}`} onClick={() => setActiveTab('commission')}><BsBarChart /> Commission</button>
      </div>

      {activeTab === 'sales' && (
        <>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-icon icon-green"><BsCurrencyDollar /></div><div className="stat-value">Rs. {totalSales.toLocaleString()}</div><div className="stat-label">Total Sales</div></div>
            <div className="stat-card"><div className="stat-icon icon-purple"><BsBarChart /></div><div className="stat-value">{totalBills}</div><div className="stat-label">Total Bills</div></div>
            <div className="stat-card"><div className="stat-icon icon-orange"><BsBarChart /></div><div className="stat-value">Rs. {totalDiscounts.toLocaleString()}</div><div className="stat-label">Total Discounts</div></div>
            <div className="stat-card"><div className="stat-icon icon-blue"><BsBarChart /></div><div className="stat-value">{salesReport.length}</div><div className="stat-label">Days in Period</div></div>
          </div>
          <div className="table-container">
            <table>
              <thead><tr><th>Date</th><th>Bills</th><th>Sales</th><th>Discounts</th><th>Received</th></tr></thead>
              <tbody>
                {salesReport.map((r, i) => (
                  <tr key={i}>
                    <td>{r.date}</td>
                    <td>{r.bill_count}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>Rs. {r.total_sales?.toLocaleString()}</td>
                    <td style={{ color: 'var(--warning)' }}>Rs. {r.total_discounts?.toLocaleString()}</td>
                    <td>Rs. {r.total_received?.toLocaleString()}</td>
                  </tr>
                ))}
                {salesReport.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No sales data for this period</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'top' && (
        <div className="table-container">
          <div className="table-header"><h3>Top 10 Best Selling Items</h3></div>
          <table>
            <thead><tr><th>#</th><th>Product</th><th>Color/Size</th><th>Units Sold</th><th>Revenue</th></tr></thead>
            <tbody>
              {topSelling.map((r, i) => (
                <tr key={i}>
                  <td><span className="badge badge-purple">{i + 1}</span></td>
                  <td style={{ fontWeight: 600 }}>{r.product_name}</td>
                  <td>{r.color} / {r.size}</td>
                  <td>{r.total_sold}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 600 }}>Rs. {r.total_revenue?.toLocaleString()}</td>
                </tr>
              ))}
              {topSelling.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No sales data yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'dead' && (
        <div className="table-container">
          <div className="table-header"><h3>Dead Stock - Items Not Selling (Last 90 Days)</h3></div>
          <table>
            <thead><tr><th>Product</th><th>Color/Size</th><th>Stock</th><th>Price</th><th>Days in Stock</th><th>Brand</th></tr></thead>
            <tbody>
              {deadStock.map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{r.product_name}</td>
                  <td>{r.color} / {r.size}</td>
                  <td><span className="badge badge-danger">{r.quantity}</span></td>
                  <td>Rs. {r.selling_price}</td>
                  <td>{Math.round(r.days_in_stock || 0)} days</td>
                  <td>{r.brand_name || '-'}</td>
                </tr>
              ))}
              {deadStock.length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No dead stock found!</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'profit' && profitReport && (
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-icon icon-green"><BsCurrencyDollar /></div><div className="stat-value">Rs. {(profitReport.revenue || 0).toLocaleString()}</div><div className="stat-label">Total Revenue</div></div>
          <div className="stat-card"><div className="stat-icon icon-orange"><BsCurrencyDollar /></div><div className="stat-value">Rs. {(profitReport.cost || 0).toLocaleString()}</div><div className="stat-label">Total Cost</div></div>
          <div className="stat-card"><div className="stat-icon icon-green"><BsCurrencyDollar /></div><div className="stat-value">Rs. {(profitReport.profit || 0).toLocaleString()}</div><div className="stat-label">Net Profit</div></div>
          <div className="stat-card"><div className="stat-icon icon-blue"><BsGraphUp /></div><div className="stat-value">{profitReport.margin_percent || 0}%</div><div className="stat-label">Profit Margin</div></div>
        </div>
      )}

      {activeTab === 'commission' && (
        <>
          <div className="stats-grid">
            {commission.map(c => (
              <div key={c.id} className="stat-card">
                <div className="stat-icon icon-purple"><BsBarChart /></div>
                <div className="stat-value" style={{ fontSize: 16 }}>{c.name}</div>
                <div className="stat-label" style={{ marginBottom: 8 }}>Bills: {c.total_bills} | Sales: Rs. {c.total_sales?.toLocaleString()}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--success)' }}>Commission: Rs. {c.commission?.toLocaleString()}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rate: {c.commission_rate}%</div>
              </div>
            ))}
            {commission.length === 0 && <div className="empty-state"><p>No salespersons configured</p></div>}
          </div>
        </>
      )}
    </div>
  );
}
