import React, { useState, useEffect } from 'react';
import {
  BsGrid1X2Fill, BsCart3, BsBoxSeam, BsTag, BsPeople, BsArrowReturnLeft,
  BsBarChart, BsGear, BsTags, BsPersonBadge, BsExclamationTriangle, BsReceipt,
  BsBoxArrowRight, BsPersonCircle, BsShieldLock
} from 'react-icons/bs';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import BarcodePrint from './pages/BarcodePrint';
import Customers from './pages/Customers';
import Returns from './pages/Returns';
import Reports from './pages/Reports';
import Promotions from './pages/Promotions';
import Salespersons from './pages/Salespersons';
import Settings from './pages/Settings';

const allNavItems = [
  { section: 'Main' },
  { id: 'dashboard', label: 'Dashboard', icon: BsGrid1X2Fill, roles: ['admin', 'manager', 'cashier'] },
  { id: 'pos', label: 'Billing / POS', icon: BsCart3, roles: ['admin', 'manager', 'cashier'] },
  { section: 'Inventory', roles: ['admin', 'manager'] },
  { id: 'products', label: 'Products & Stock', icon: BsBoxSeam, roles: ['admin', 'manager'] },
  { id: 'barcode', label: 'Barcode Printing', icon: BsTag, roles: ['admin', 'manager'] },
  { section: 'Sales', roles: ['admin', 'manager'] },
  { id: 'promotions', label: 'Discounts & Offers', icon: BsTags, roles: ['admin', 'manager'] },
  { id: 'returns', label: 'Returns & Exchange', icon: BsArrowReturnLeft, roles: ['admin', 'manager', 'cashier'] },
  { section: 'People', roles: ['admin', 'manager'] },
  { id: 'customers', label: 'Customers (CRM)', icon: BsPeople, roles: ['admin', 'manager', 'cashier'] },
  { id: 'salespersons', label: 'Sales Staff', icon: BsPersonBadge, roles: ['admin', 'manager'] },
  { section: 'Analytics', roles: ['admin', 'manager'] },
  { id: 'reports', label: 'Reports', icon: BsBarChart, roles: ['admin', 'manager'] },
  { section: 'System', roles: ['admin'] },
  { id: 'users', label: 'User Management', icon: BsShieldLock, roles: ['admin'] },
  { id: 'settings', label: 'Shop Settings', icon: BsGear, roles: ['admin'] },
];

const pageNames = {
  dashboard: 'Dashboard',
  pos: 'Billing / POS',
  products: 'Products & Inventory',
  barcode: 'Barcode & Tag Printing',
  promotions: 'Discounts & Promotions',
  returns: 'Returns & Exchanges',
  customers: 'Customer Management (CRM)',
  salespersons: 'Sales Staff',
  reports: 'Reports & Analytics',
  settings: 'Shop Settings',
  users: 'User Management',
};

export default function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    const saved = localStorage.getItem('garments_pos_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch(e) {}
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('garments_pos_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('garments_pos_user');
    setCurrentPage('dashboard');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const navItems = allNavItems.filter(item => {
    if (item.section) return item.roles ? item.roles.includes(user.role) : true;
    return item.roles.includes(user.role);
  });

  const roleColors = { admin: '#6c5ce7', manager: '#fdcb6e', cashier: '#00cec9' };
  const roleLabels = { admin: 'Admin', manager: 'Manager', cashier: 'Cashier' };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard onNavigate={setCurrentPage} />;
      case 'pos': return <POS />;
      case 'products': return <Products />;
      case 'barcode': return <BarcodePrint />;
      case 'promotions': return <Promotions />;
      case 'returns': return <Returns />;
      case 'customers': return <Customers />;
      case 'salespersons': return <Salespersons />;
      case 'reports': return <Reports />;
      case 'settings': return <Settings />;
      case 'users': return <UserManagement />;
      default: return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="app-container">
      <aside className="sidebar" style={{ borderRight: '1px solid rgba(108,92,231,0.08)' }}>
        <div className="sidebar-logo" style={{ borderBottom: '1px solid rgba(108,92,231,0.08)' }}>
          <div className="logo-icon" style={{
            background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
            boxShadow: '0 8px 25px rgba(108,92,231,0.3)',
          }}>
            <BsReceipt />
          </div>
          <h1 style={{
            background: 'linear-gradient(135deg, #fff, #a29bfe)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            fontSize: 18, fontWeight: 800,
          }}>GARMENTS POS</h1>
          <p style={{ fontSize: 10, color: '#6666aa', letterSpacing: 2, textTransform: 'uppercase' }}>Smart Shop Management</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item, i) => {
            if (item.section && item.roles && !item.roles.includes(user.role)) return null;
            if (item.section) {
              return <div key={i} className="nav-section-title" style={{ fontSize: 9, color: '#5555aa', letterSpacing: 2, padding: '12px 16px 6px', textTransform: 'uppercase', fontWeight: 700 }}>{item.section}</div>;
            }
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <div
                key={item.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setCurrentPage(item.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 16px', margin: '2px 8px', borderRadius: 10,
                  cursor: 'pointer', fontSize: 13, fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#a29bfe' : '#7878aa',
                  background: isActive ? 'rgba(108,92,231,0.12)' : 'transparent',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(108,92,231,0.06)';
                    e.currentTarget.style.color = '#a29bfe';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#7878aa';
                  }
                }}
              >
                <Icon style={{ fontSize: 16, opacity: isActive ? 1 : 0.6 }} />
                <span>{item.label}</span>
                {isActive && <div style={{ marginLeft: 'auto', width: 4, height: 4, borderRadius: '50%', background: '#a29bfe' }} />}
              </div>
            );
          })}
        </nav>

        {/* User Info at Bottom */}
        <div className="sidebar-user" style={{
          borderTop: '1px solid rgba(108,92,231,0.08)',
          padding: '16px 12px', display: 'flex', alignItems: 'center', gap: 10,
          background: 'rgba(108,92,231,0.03)',
        }}>
          <div className="user-avatar" style={{
            width: 36, height: 36, borderRadius: 10,
            background: `linear-gradient(135deg, ${roleColors[user.role]}, ${roleColors[user.role]}88)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, color: 'white', flexShrink: 0,
          }}>
            <BsPersonCircle />
          </div>
          <div className="user-info" style={{ flex: 1, minWidth: 0 }}>
            <div className="user-name" style={{ fontSize: 12, fontWeight: 600, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.full_name}</div>
            <div className="user-role" style={{ fontSize: 10, color: roleColors[user.role], fontWeight: 500, textTransform: 'capitalize' }}>{roleLabels[user.role]}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout" style={{
            background: 'rgba(214,48,49,0.08)', border: '1px solid rgba(214,48,49,0.15)',
            borderRadius: 8, padding: '6px 8px', color: '#ff7675', cursor: 'pointer',
            transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(214,48,49,0.15)'; e.currentTarget.style.borderColor = 'rgba(214,48,49,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(214,48,49,0.08)'; e.currentTarget.style.borderColor = 'rgba(214,48,49,0.15)'; }}
          >
            <BsBoxArrowRight style={{ fontSize: 14 }} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar" style={{
          borderBottom: '1px solid rgba(108,92,231,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 28px', height: 56,
        }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>{pageNames[currentPage]}</h2>
          <div className="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{
              fontSize: 11, color: '#6666aa', background: 'rgba(108,92,231,0.06)',
              padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(108,92,231,0.1)',
            }}>
              {new Date().toLocaleDateString('en-PK', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
            </span>
          </div>
        </header>
        <div className="page-content" style={{ padding: 24 }}>
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

// ===================== USER MANAGEMENT COMPONENT =====================
function UserManagement() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({ username: '', password: '', full_name: '', role: 'cashier' });

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => { setUsers(await window.electronAPI.getUsers()); };

  const handleSave = async () => {
    if (!form.username || !form.full_name) { alert('Username and name required'); return; }
    if (!editingUser && !form.password) { alert('Password required for new user'); return; }
    if (editingUser) {
      await window.electronAPI.updateUser(editingUser.id, { ...form, is_active: editingUser.is_active });
    } else {
      await window.electronAPI.addUser(form);
    }
    setShowModal(false);
    setEditingUser(null);
    setForm({ username: '', password: '', full_name: '', role: 'cashier' });
    loadUsers();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this user?')) { await window.electronAPI.deleteUser(id); loadUsers(); }
  };

  const roleColors = { admin: '#6c5ce7', manager: '#fdcb6e', cashier: '#00cec9' };

  return (
    <div>
      <div className="search-filter-bar">
        <button className="btn btn-primary" onClick={() => { setEditingUser(null); setForm({ username: '', password: '', full_name: '', role: 'cashier' }); setShowModal(true); }}>
          + Add User
        </button>
      </div>
      <div className="table-container">
        <table>
          <thead><tr><th>Username</th><th>Full Name</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600 }}>{u.username}</td>
                <td>{u.full_name}</td>
                <td><span className="badge" style={{ background: `${roleColors[u.role]}22`, color: roleColors[u.role] }}>{u.role}</span></td>
                <td><span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>{u.is_active ? 'Active' : 'Disabled'}</span></td>
                <td style={{ color: 'var(--text-muted)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => { setEditingUser(u); setForm({ username: u.username, password: '', full_name: u.full_name, role: u.role }); setShowModal(true); }}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editingUser ? 'Edit User' : 'Add User'}</h3><button className="modal-close" onClick={() => setShowModal(false)}>x</button></div>
            <div className="modal-body">
              <div className="form-group"><label>Full Name *</label><input type="text" className="form-input" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} /></div>
              <div className="form-row">
                <div className="form-group"><label>Username *</label><input type="text" className="form-input" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} /></div>
                <div className="form-group"><label>{editingUser ? 'New Password (leave blank to keep)' : 'Password *'}</label><input type="password" className="form-input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Role *</label>
                <select className="form-input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="cashier">Cashier</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>{editingUser ? 'Update' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
