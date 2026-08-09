const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { initializeDatabase, run, runNoSave, queryOne, queryAll, saveDatabase } = require('./database');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
    },
    title: 'Garments POS System',
    backgroundColor: '#0a0a23',
  });

  const startUrl = app.isPackaged
    ? `file://${path.join(__dirname, '..', 'build', 'index.html')}`
    : 'http://localhost:3000';
  mainWindow.loadURL(startUrl);
  if (!app.isPackaged) mainWindow.webContents.openDevTools();
}

app.whenReady().then(async () => {
  await initializeDatabase();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

// ===================== IMAGE PICKER =====================
ipcMain.handle('pick-image', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Product Image',
    filters: [
      { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'] }
    ],
    properties: ['openFile']
  });
  if (result.canceled || !result.filePaths.length) return null;
  return result.filePaths[0];
});

// ===================== AUTH / LOGIN =====================
ipcMain.handle('login', (e, { username, password }) => {
  const user = queryOne('SELECT * FROM users WHERE username=? AND password=? AND is_active=1', [username, password]);
  if (user) {
    return { success: true, user: { id: user.id, username: user.username, full_name: user.full_name, role: user.role } };
  }
  return { success: false, error: 'Invalid username or password' };
});

ipcMain.handle('get-users', () => {
  return queryAll('SELECT id, username, full_name, role, is_active, created_at FROM users ORDER BY created_at DESC');
});

ipcMain.handle('add-user', (e, data) => {
  run('INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)',
    [data.username, data.password, data.full_name, data.role || 'cashier']);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('update-user', (e, id, data) => {
  if (data.password) {
    run('UPDATE users SET username=?, password=?, full_name=?, role=?, is_active=? WHERE id=?',
      [data.username, data.password, data.full_name, data.role, data.is_active, id]);
  } else {
    run('UPDATE users SET username=?, full_name=?, role=?, is_active=? WHERE id=?',
      [data.username, data.full_name, data.role, data.is_active, id]);
  }
  return { success: true };
});

ipcMain.handle('delete-user', (e, id) => {
  run('DELETE FROM users WHERE id=?', [id]);
  return { success: true };
});

// ===================== PRODUCTS =====================
ipcMain.handle('get-products', () => {
  return queryAll(`
    SELECT p.*, c.name as category_name, b.name as brand_name,
    (SELECT COUNT(*) FROM variants WHERE product_id = p.id) as variant_count,
    (SELECT COALESCE(SUM(quantity), 0) FROM variants WHERE product_id = p.id) as total_stock
    FROM products p LEFT JOIN categories c ON p.category_id = c.id LEFT JOIN brands b ON p.brand_id = b.id
    ORDER BY p.created_at DESC
  `);
});

ipcMain.handle('add-product', (e, data) => {
  run('INSERT INTO products (name, category_id, brand_id, design_code, cost_price, selling_price, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.name, data.category_id || null, data.brand_id || null, data.design_code || null, data.cost_price || 0, data.selling_price || 0, data.image_path || null]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('update-product', (e, id, data) => {
  run('UPDATE products SET name=?, category_id=?, brand_id=?, design_code=?, cost_price=?, selling_price=?, image_path=? WHERE id=?',
    [data.name, data.category_id || null, data.brand_id || null, data.design_code || null, data.cost_price || 0, data.selling_price || 0, data.image_path || null, id]);
  return { success: true };
});

ipcMain.handle('delete-product', (e, id) => {
  run('DELETE FROM products WHERE id=?', [id]);
  return { success: true };
});

// ===================== VARIANTS =====================
ipcMain.handle('get-variants', (e, productId) => {
  return queryAll('SELECT * FROM variants WHERE product_id=? ORDER BY color, size', [productId]);
});

ipcMain.handle('get-all-variants', () => {
  return queryAll(`
    SELECT v.*, p.name as product_name, p.design_code, b.name as brand_name
    FROM variants v JOIN products p ON v.product_id = p.id LEFT JOIN brands b ON p.brand_id = b.id
    ORDER BY p.name, v.color, v.size
  `);
});

ipcMain.handle('add-variant', (e, data) => {
  run('INSERT INTO variants (product_id, sku, barcode, color, size, quantity, low_stock_threshold, cost_price, selling_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.product_id, data.sku, data.barcode, data.color, data.size, data.quantity || 0, data.low_stock_threshold || 5, data.cost_price || 0, data.selling_price || 0]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('update-variant', (e, id, data) => {
  run('UPDATE variants SET sku=?, barcode=?, color=?, size=?, quantity=?, low_stock_threshold=?, cost_price=?, selling_price=? WHERE id=?',
    [data.sku, data.barcode, data.color, data.size, data.quantity, data.low_stock_threshold, data.cost_price, data.selling_price, id]);
  return { success: true };
});

ipcMain.handle('delete-variant', (e, id) => {
  run('DELETE FROM variants WHERE id=?', [id]);
  return { success: true };
});

ipcMain.handle('generate-variants', (e, productId, colors, sizes) => {
  const product = queryOne('SELECT * FROM products WHERE id=?', [productId]);
  if (!product) return { error: 'Product not found' };
  let count = 0;
  for (const color of colors) {
    for (const size of sizes) {
      const sku = `${(product.design_code || product.name.substring(0, 3).toUpperCase())}-${color.substring(0, 3).toUpperCase()}-${size}`;
      const barcode = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
      try {
        run('INSERT OR IGNORE INTO variants (product_id, sku, barcode, color, size, quantity, cost_price, selling_price) VALUES (?, ?, ?, ?, ?, 0, ?, ?)',
          [productId, sku, barcode, color, size, product.cost_price, product.selling_price]);
        count++;
      } catch (e) { /* skip duplicate */ }
    }
  }
  return { success: true, created: count };
});

ipcMain.handle('search-variant-barcode', (e, barcode) => {
  return queryOne(`
    SELECT v.*, p.name as product_name, p.design_code, b.name as brand_name
    FROM variants v JOIN products p ON v.product_id = p.id LEFT JOIN brands b ON p.brand_id = b.id
    WHERE v.barcode = ?
  `, [barcode]);
});

ipcMain.handle('update-stock', (e, id, qty) => {
  run('UPDATE variants SET quantity = quantity + ? WHERE id = ?', [qty, id]);
  return { success: true };
});

ipcMain.handle('get-low-stock', () => {
  return queryAll(`
    SELECT v.*, p.name as product_name, b.name as brand_name
    FROM variants v JOIN products p ON v.product_id = p.id LEFT JOIN brands b ON p.brand_id = b.id
    WHERE v.quantity <= v.low_stock_threshold ORDER BY v.quantity ASC
  `);
});

// ===================== CATEGORIES & BRANDS =====================
ipcMain.handle('get-categories', () => queryAll('SELECT * FROM categories ORDER BY name'));

ipcMain.handle('add-category', (e, name) => {
  run('INSERT INTO categories (name) VALUES (?)', [name]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('delete-category', (e, id) => { run('DELETE FROM categories WHERE id=?', [id]); return { success: true }; });

ipcMain.handle('get-brands', () => queryAll('SELECT * FROM brands ORDER BY name'));

ipcMain.handle('add-brand', (e, name) => {
  run('INSERT INTO brands (name) VALUES (?)', [name]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('delete-brand', (e, id) => { run('DELETE FROM brands WHERE id=?', [id]); return { success: true }; });

// ===================== CUSTOMERS =====================
ipcMain.handle('get-customers', () => queryAll('SELECT * FROM customers ORDER BY name'));

ipcMain.handle('add-customer', (e, data) => {
  run('INSERT INTO customers (name, phone, email, address, preferred_sizes, preferred_colors) VALUES (?, ?, ?, ?, ?, ?)',
    [data.name, data.phone || null, data.email || null, data.address || null, data.preferred_sizes || null, data.preferred_colors || null]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('update-customer', (e, id, data) => {
  run('UPDATE customers SET name=?, phone=?, email=?, address=?, preferred_sizes=?, preferred_colors=? WHERE id=?',
    [data.name, data.phone || null, data.email || null, data.address || null, data.preferred_sizes || null, data.preferred_colors || null, id]);
  return { success: true };
});

ipcMain.handle('delete-customer', (e, id) => { run('DELETE FROM customers WHERE id=?', [id]); return { success: true }; });

ipcMain.handle('get-customer-phone', (e, phone) => queryOne('SELECT * FROM customers WHERE phone=?', [phone]));

// ===================== SALESPERSONS =====================
ipcMain.handle('get-salespersons', () => queryAll('SELECT * FROM salespersons ORDER BY name'));

ipcMain.handle('add-salesperson', (e, data) => {
  run('INSERT INTO salespersons (name, phone, commission_rate) VALUES (?, ?, ?)', [data.name, data.phone || null, data.commission_rate || 2.0]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('update-salesperson', (e, id, data) => {
  run('UPDATE salespersons SET name=?, phone=?, commission_rate=?, is_active=? WHERE id=?',
    [data.name, data.phone || null, data.commission_rate, data.is_active, id]);
  return { success: true };
});

ipcMain.handle('delete-salesperson', (e, id) => { run('DELETE FROM salespersons WHERE id=?', [id]); return { success: true }; });

// ===================== BILLS =====================
function generateBillNumber() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const row = queryOne("SELECT COUNT(*) as c FROM bills WHERE bill_number LIKE ?", [`BILL-${date}-%`]);
  return `BILL-${date}-${String((row?.c || 0) + 1).padStart(4, '0')}`;
}

ipcMain.handle('create-bill', (e, data) => {
  try {
    const billNumber = generateBillNumber();
    runNoSave(`INSERT INTO bills (bill_number, customer_id, salesperson_id, subtotal, discount_amount, discount_type, tax_amount, total, paid_amount, payment_method, payment_details, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [billNumber, data.customer_id || null, data.salesperson_id || null, data.subtotal, data.discount_amount || 0, data.discount_type || null, data.tax_amount || 0, data.total, data.paid_amount, data.payment_method || 'cash', data.payment_details || null, data.status || 'completed', data.notes || null]);

    const billRow = queryOne('SELECT last_insert_rowid() as id');
    const billId = billRow.id;

    if (data.items && data.items.length > 0) {
      data.items.forEach(item => {
        runNoSave('INSERT INTO bill_items (bill_id, variant_id, product_name, color, size, quantity, unit_price, discount, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [billId, item.variant_id, item.product_name, item.color, item.size, item.quantity, item.unit_price, item.discount || 0, item.total]);
        runNoSave('UPDATE variants SET quantity = quantity - ? WHERE id = ?', [item.quantity, item.variant_id]);
      });
    }

    if (data.credit_note_id) {
      runNoSave('UPDATE credit_notes SET is_used=1, used_in_bill_id=? WHERE id=?', [billId, data.credit_note_id]);
      const cn = queryOne('SELECT amount, customer_id FROM credit_notes WHERE id=?', [data.credit_note_id]);
      if (cn) runNoSave('UPDATE customers SET credit_balance = credit_balance - ? WHERE id=?', [cn.amount, cn.customer_id]);
    }

    if (data.coupon_id) {
      runNoSave('UPDATE coupons SET used_count = used_count + 1 WHERE id=?', [data.coupon_id]);
    }

    if (data.customer_id) {
      runNoSave('UPDATE customers SET total_purchases = total_purchases + 1, total_spent = total_spent + ? WHERE id=?', [data.total, data.customer_id]);
    }

    saveDatabase();
    return { id: billId, bill_number: billNumber };
  } catch (err) {
    console.error('create-bill error:', err);
    throw err;
  }
});

ipcMain.handle('get-bills', (e, filters) => {
  let query = 'SELECT b.*, c.name as customer_name, s.name as salesperson_name FROM bills b LEFT JOIN customers c ON b.customer_id = c.id LEFT JOIN salespersons s ON b.salesperson_id = s.id WHERE 1=1';
  const params = [];
  if (filters?.start_date) { query += ' AND DATE(b.created_at) >= ?'; params.push(filters.start_date); }
  if (filters?.end_date) { query += ' AND DATE(b.created_at) <= ?'; params.push(filters.end_date); }
  if (filters?.customer_id) { query += ' AND b.customer_id = ?'; params.push(filters.customer_id); }
  if (filters?.status) { query += ' AND b.status = ?'; params.push(filters.status); }
  query += ' ORDER BY b.created_at DESC';
  if (filters?.limit) { query += ' LIMIT ?'; params.push(filters.limit); }
  return queryAll(query, params);
});

ipcMain.handle('get-bill-by-id', (e, id) => {
  return queryOne(`SELECT b.*, c.name as customer_name, c.phone as customer_phone, s.name as salesperson_name FROM bills b LEFT JOIN customers c ON b.customer_id = c.id LEFT JOIN salespersons s ON b.salesperson_id = s.id WHERE b.id = ?`, [id]);
});

ipcMain.handle('get-bill-items', (e, billId) => queryAll('SELECT * FROM bill_items WHERE bill_id=?', [parseInt(billId)]));

// ===================== PROMOTIONS =====================
ipcMain.handle('get-promotions', () => queryAll('SELECT * FROM promotions ORDER BY created_at DESC'));

ipcMain.handle('add-promotion', (e, data) => {
  run('INSERT INTO promotions (name, type, value, min_quantity, min_amount, buy_quantity, get_quantity, start_date, end_date, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.name, data.type, data.value, data.min_quantity || 1, data.min_amount || 0, data.buy_quantity || null, data.get_quantity || null, data.start_date || null, data.end_date || null, data.is_active !== undefined ? data.is_active : 1]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('update-promotion', (e, id, data) => {
  run('UPDATE promotions SET name=?, type=?, value=?, min_quantity=?, min_amount=?, buy_quantity=?, get_quantity=?, start_date=?, end_date=?, is_active=? WHERE id=?',
    [data.name, data.type, data.value, data.min_quantity, data.min_amount, data.buy_quantity, data.get_quantity, data.start_date, data.end_date, data.is_active, id]);
  return { success: true };
});

ipcMain.handle('delete-promotion', (e, id) => { run('DELETE FROM promotions WHERE id=?', [id]); return { success: true }; });

ipcMain.handle('apply-promotions', (e, items, subtotal) => {
  const activePromos = queryAll('SELECT * FROM promotions WHERE is_active=1');
  let totalDiscount = 0;
  const applied = [];
  for (const promo of activePromos) {
    if (promo.end_date && new Date(promo.end_date) < new Date()) continue;
    if (promo.start_date && new Date(promo.start_date) > new Date()) continue;
    if (promo.type === 'flat_percent' && subtotal >= promo.min_amount) {
      const disc = subtotal * (promo.value / 100);
      totalDiscount += disc;
      applied.push({ name: promo.name, discount: disc });
    } else if (promo.type === 'flat_amount' && subtotal >= promo.min_amount) {
      totalDiscount += promo.value;
      applied.push({ name: promo.name, discount: promo.value });
    } else if (promo.type === 'buy_x_get_y') {
      const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);
      if (totalQty >= promo.min_quantity) {
        const freeItems = Math.floor(totalQty / promo.buy_quantity) * promo.get_quantity;
        const avgPrice = items.length > 0 ? items.reduce((s, i) => s + i.unit_price, 0) / items.length : 0;
        const disc = freeItems * avgPrice;
        totalDiscount += disc;
        applied.push({ name: promo.name, discount: disc, free_items: freeItems });
      }
    }
  }
  return { totalDiscount: Math.round(totalDiscount), applied_promotions: applied };
});

// ===================== COUPONS =====================
ipcMain.handle('get-coupons', () => queryAll('SELECT * FROM coupons ORDER BY created_at DESC'));

ipcMain.handle('add-coupon', (e, data) => {
  run('INSERT INTO coupons (code, type, value, min_amount, max_uses, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.code, data.type, data.value, data.min_amount || 0, data.max_uses || 1, data.start_date || null, data.end_date || null]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id };
});

ipcMain.handle('validate-coupon', (e, code, amount) => {
  const coupon = queryOne('SELECT * FROM coupons WHERE code=? AND is_active=1', [code]);
  if (!coupon) return { valid: false, error: 'Coupon not found' };
  if (coupon.used_count >= coupon.max_uses) return { valid: false, error: 'Coupon fully used' };
  if (coupon.end_date && new Date(coupon.end_date) < new Date()) return { valid: false, error: 'Coupon expired' };
  if (amount < coupon.min_amount) return { valid: false, error: `Minimum bill amount: Rs. ${coupon.min_amount}` };
  let discount = 0;
  if (coupon.type === 'percentage') discount = amount * (coupon.value / 100);
  else if (coupon.type === 'fixed') discount = coupon.value;
  return { valid: true, coupon, discount: Math.round(discount) };
});

ipcMain.handle('use-coupon', (e, id) => { run('UPDATE coupons SET used_count = used_count + 1 WHERE id=?', [id]); return { success: true }; });

// ===================== CREDIT NOTES =====================
function generateCreditNumber() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const row = queryOne("SELECT COUNT(*) as c FROM credit_notes WHERE note_number LIKE ?", [`CN-${date}-%`]);
  return `CN-${date}-${String((row?.c || 0) + 1).padStart(4, '0')}`;
}

ipcMain.handle('create-credit-note', (e, data) => {
  const noteNumber = generateCreditNumber();
  run('INSERT INTO credit_notes (note_number, customer_id, amount, bill_id, reason) VALUES (?, ?, ?, ?, ?)',
    [noteNumber, data.customer_id, data.amount, data.bill_id || null, data.reason || null]);
  run('UPDATE customers SET credit_balance = credit_balance + ? WHERE id = ?', [data.amount, data.customer_id]);
  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id, note_number: noteNumber };
});

ipcMain.handle('get-credit-notes', (e, customerId) => {
  if (customerId) return queryAll('SELECT * FROM credit_notes WHERE customer_id=? AND is_used=0 ORDER BY created_at DESC', [customerId]);
  return queryAll('SELECT cn.*, c.name as customer_name FROM credit_notes cn LEFT JOIN customers c ON cn.customer_id = c.id ORDER BY created_at DESC');
});

ipcMain.handle('use-credit-note', (e, id, billId) => {
  const note = queryOne('SELECT * FROM credit_notes WHERE id=?', [id]);
  if (!note) return { error: 'Credit note not found' };
  run('UPDATE credit_notes SET is_used=1, used_in_bill_id=? WHERE id=?', [billId, id]);
  run('UPDATE customers SET credit_balance = credit_balance - ? WHERE id=?', [note.amount, note.customer_id]);
  return { success: true };
});

ipcMain.handle('get-customer-credit', (e, customerId) => {
  const result = queryOne('SELECT credit_balance FROM customers WHERE id=?', [customerId]);
  return result ? result.credit_balance : 0;
});

// ===================== RETURNS =====================
function generateReturnNumber() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const row = queryOne("SELECT COUNT(*) as c FROM returns WHERE return_number LIKE ?", [`RET-${date}-%`]);
  return `RET-${date}-${String((row?.c || 0) + 1).padStart(4, '0')}`;
}

ipcMain.handle('create-return', (e, data) => {
  const returnNumber = generateReturnNumber();
  run('INSERT INTO returns (return_number, original_bill_id, customer_id, variant_id, quantity, reason, status, refund_amount, credit_note_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [returnNumber, data.original_bill_id, data.customer_id || null, data.variant_id, data.quantity, data.reason || null, 'completed', data.refund_amount || 0, data.credit_note_id || null]);
  run('UPDATE variants SET quantity = quantity + ? WHERE id = ?', [data.quantity, data.variant_id]);

  if (data.create_credit && data.customer_id && data.refund_amount > 0) {
    const cnNum = generateCreditNumber();
    run('INSERT INTO credit_notes (note_number, customer_id, amount, bill_id, reason) VALUES (?, ?, ?, ?, ?)',
      [cnNum, data.customer_id, data.refund_amount, data.original_bill_id, 'Return refund']);
    run('UPDATE customers SET credit_balance = credit_balance + ? WHERE id = ?', [data.refund_amount, data.customer_id]);
    const cnRow = queryOne('SELECT last_insert_rowid() as id');
    const retRow = queryOne('SELECT last_insert_rowid() as id');
    run('UPDATE returns SET credit_note_id = ? WHERE id = ?', [cnRow.id, retRow.id]);
  }

  const row = queryOne('SELECT last_insert_rowid() as id');
  return { id: row.id, return_number: returnNumber };
});

ipcMain.handle('get-returns', () => {
  return queryAll(`
    SELECT r.*, b.bill_number, c.name as customer_name, v.color, v.size, p.name as product_name
    FROM returns r LEFT JOIN bills b ON r.original_bill_id = b.id LEFT JOIN customers c ON r.customer_id = c.id
    LEFT JOIN variants v ON r.variant_id = v.id LEFT JOIN products p ON v.product_id = p.id
    ORDER BY r.created_at DESC
  `);
});

// ===================== REPORTS =====================
ipcMain.handle('get-sales-report', (e, startDate, endDate) => {
  return queryAll(`SELECT DATE(created_at) as date, COUNT(*) as bill_count, SUM(total) as total_sales, SUM(discount_amount) as total_discounts, SUM(paid_amount) as total_received FROM bills WHERE status='completed' AND DATE(created_at) BETWEEN ? AND ? GROUP BY DATE(created_at) ORDER BY date DESC`, [startDate, endDate]);
});

ipcMain.handle('get-top-selling', (e, limit = 10) => {
  return queryAll(`SELECT bi.product_name, bi.color, bi.size, SUM(bi.quantity) as total_sold, SUM(bi.total) as total_revenue FROM bill_items bi JOIN bills b ON bi.bill_id = b.id WHERE b.status='completed' GROUP BY bi.variant_id ORDER BY total_sold DESC LIMIT ?`, [limit]);
});

ipcMain.handle('get-dead-stock', () => {
  return queryAll(`SELECT v.*, p.name as product_name, b.name as brand_name FROM variants v JOIN products p ON v.product_id = p.id LEFT JOIN brands b ON p.brand_id = b.id WHERE v.id NOT IN (SELECT DISTINCT bi.variant_id FROM bill_items bi JOIN bills b ON bi.bill_id = b.id WHERE b.status='completed' AND b.created_at >= date('now', '-90 days')) AND v.quantity > 0 ORDER BY v.quantity DESC`);
});

ipcMain.handle('get-profit-report', (e, startDate, endDate) => {
  return queryOne(`SELECT SUM(bi.total) as revenue, SUM(bi.quantity * v.cost_price) as cost, SUM(bi.total) - SUM(bi.quantity * v.cost_price) as profit, CASE WHEN SUM(bi.total) > 0 THEN ROUND((SUM(bi.total) - SUM(bi.quantity * v.cost_price)) * 100.0 / SUM(bi.total), 2) ELSE 0 END as margin_percent FROM bill_items bi JOIN bills b ON bi.bill_id = b.id JOIN variants v ON bi.variant_id = v.id WHERE b.status='completed' AND DATE(b.created_at) BETWEEN ? AND ?`, [startDate, endDate]);
});

ipcMain.handle('get-salesperson-commission', (e, startDate, endDate) => {
  return queryAll(`SELECT s.id, s.name, s.commission_rate, COUNT(b.id) as total_bills, COALESCE(SUM(b.total), 0) as total_sales, CASE WHEN SUM(b.total) > 0 THEN ROUND(SUM(b.total) * s.commission_rate / 100, 2) ELSE 0 END as commission FROM salespersons s LEFT JOIN bills b ON s.id = b.salesperson_id AND b.status='completed' AND DATE(b.created_at) BETWEEN ? AND ? WHERE s.is_active=1 GROUP BY s.id ORDER BY commission DESC`, [startDate, endDate]);
});

ipcMain.handle('get-dashboard-stats', () => {
  const today = new Date().toISOString().slice(0, 10);
  const todaySales = queryOne("SELECT COUNT(*) as count, COALESCE(SUM(total),0) as total FROM bills WHERE DATE(created_at)=? AND status='completed'", [today]);
  const monthStart = today.slice(0, 7) + '-01';
  const monthSales = queryOne("SELECT COUNT(*) as count, COALESCE(SUM(total),0) as total FROM bills WHERE DATE(created_at) BETWEEN ? AND ? AND status='completed'", [monthStart, today]);
  const totalProducts = queryOne('SELECT COUNT(*) as count FROM products');
  const totalVariants = queryOne('SELECT COUNT(*) as count FROM variants');
  const lowStock = queryOne('SELECT COUNT(*) as count FROM variants WHERE quantity <= low_stock_threshold');
  const totalCustomers = queryOne('SELECT COUNT(*) as count FROM customers');
  const pendingReturns = queryOne("SELECT COUNT(*) as count FROM returns WHERE status='pending'");
  const todayBills = queryAll("SELECT bill_number, total, created_at FROM bills WHERE DATE(created_at)=? AND status='completed' ORDER BY created_at DESC LIMIT 10", [today]);
  return {
    today_bills: todaySales?.count || 0, today_revenue: todaySales?.total || 0,
    month_bills: monthSales?.count || 0, month_revenue: monthSales?.total || 0,
    total_products: totalProducts?.count || 0, total_variants: totalVariants?.count || 0,
    low_stock_count: lowStock?.count || 0, total_customers: totalCustomers?.count || 0,
    pending_returns: pendingReturns?.count || 0, recent_bills: todayBills
  };
});

ipcMain.handle('get-daily-sales', (e, days = 30) => {
  return queryAll(`SELECT DATE(created_at) as date, COUNT(*) as bills, SUM(total) as revenue FROM bills WHERE status='completed' AND created_at >= date('now', '-' || ? || ' days') GROUP BY DATE(created_at) ORDER BY date`, [days]);
});

// ===================== SETTINGS =====================
ipcMain.handle('get-settings', () => {
  const rows = queryAll('SELECT * FROM settings');
  const settings = {};
  rows.forEach(r => { settings[r.key] = r.value; });
  return settings;
});

ipcMain.handle('update-settings', (e, data) => {
  for (const [key, value] of Object.entries(data)) {
    run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value]);
  }
  return { success: true };
});
