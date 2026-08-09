const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

let db = null;
let dbPath = '';

async function initializeDatabase() {
  const SQL = await initSqlJs();
  dbPath = path.join(app.getPath('userData'), 'garments_pos.db');

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category_id INTEGER,
      brand_id INTEGER,
      design_code TEXT UNIQUE,
      cost_price REAL DEFAULT 0,
      selling_price REAL DEFAULT 0,
      image_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (brand_id) REFERENCES brands(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      barcode TEXT UNIQUE NOT NULL,
      color TEXT NOT NULL,
      size TEXT NOT NULL,
      quantity INTEGER DEFAULT 0,
      low_stock_threshold INTEGER DEFAULT 5,
      cost_price REAL,
      selling_price REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT UNIQUE,
      email TEXT,
      address TEXT,
      preferred_sizes TEXT,
      preferred_colors TEXT,
      credit_balance REAL DEFAULT 0,
      total_purchases INTEGER DEFAULT 0,
      total_spent REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS salespersons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      commission_rate REAL DEFAULT 2.0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bill_number TEXT UNIQUE NOT NULL,
      customer_id INTEGER,
      salesperson_id INTEGER,
      subtotal REAL DEFAULT 0,
      discount_amount REAL DEFAULT 0,
      discount_type TEXT,
      tax_amount REAL DEFAULT 0,
      total REAL DEFAULT 0,
      paid_amount REAL DEFAULT 0,
      payment_method TEXT DEFAULT 'cash',
      payment_details TEXT,
      status TEXT DEFAULT 'completed',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (salesperson_id) REFERENCES salespersons(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS bill_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bill_id INTEGER NOT NULL,
      variant_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      color TEXT NOT NULL,
      size TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      discount REAL DEFAULT 0,
      total REAL NOT NULL,
      FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
      FOREIGN KEY (variant_id) REFERENCES variants(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS promotions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      min_quantity INTEGER DEFAULT 1,
      min_amount REAL DEFAULT 0,
      buy_quantity INTEGER,
      get_quantity INTEGER,
      start_date DATE,
      end_date DATE,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      min_amount REAL DEFAULT 0,
      max_uses INTEGER DEFAULT 1,
      used_count INTEGER DEFAULT 0,
      start_date DATE,
      end_date DATE,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS credit_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      note_number TEXT UNIQUE NOT NULL,
      customer_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      bill_id INTEGER,
      reason TEXT,
      is_used INTEGER DEFAULT 0,
      used_in_bill_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (bill_id) REFERENCES bills(id),
      FOREIGN KEY (used_in_bill_id) REFERENCES bills(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS returns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      return_number TEXT UNIQUE NOT NULL,
      original_bill_id INTEGER NOT NULL,
      customer_id INTEGER,
      variant_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      reason TEXT,
      status TEXT DEFAULT 'pending',
      refund_amount REAL DEFAULT 0,
      credit_note_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (original_bill_id) REFERENCES bills(id),
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (variant_id) REFERENCES variants(id),
      FOREIGN KEY (credit_note_id) REFERENCES credit_notes(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT DEFAULT 'cashier',
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  const usersRows = queryAll('SELECT COUNT(*) as count FROM users');
  if (usersRows[0].count === 0) {
    run('INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)', ['admin', 'admin123', 'Shop Owner', 'admin']);
    run('INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)', ['cashier', 'cashier123', 'Cashier Staff', 'cashier']);
    run('INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)', ['manager', 'manager123', 'Shop Manager', 'manager']);
  }

  const settingsRows = queryAll('SELECT COUNT(*) as count FROM settings');
  if (settingsRows[0].count === 0) {
    const defaults = [
      ['shop_name', 'My Garments Shop'], ['shop_phone', ''], ['shop_address', ''],
      ['tax_rate', '0'], ['currency', 'PKR'], ['receipt_footer', 'Thank you for shopping with us!'],
      ['low_stock_alert', '5']
    ];
    defaults.forEach(([k, v]) => run('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', [k, v]));
  }

  const catsRows = queryAll('SELECT COUNT(*) as count FROM categories');
  if (catsRows[0].count === 0) {
    ['Shirts', 'Pants', 'Suits', 'Kurtas', 'T-Shirts', 'Jeans', 'Jackets', 'Dresses', 'Accessories'].forEach(c => {
      run('INSERT OR IGNORE INTO categories (name) VALUES (?)', [c]);
    });
    ['Bonanza', 'Khaadi', 'Gul Ahmed', 'Alkaram', 'Sapphire', 'Limelight', 'Nishat', 'Generation'].forEach(b => {
      run('INSERT OR IGNORE INTO brands (name) VALUES (?)', [b]);
    });
  }

  const prodRows = queryAll('SELECT COUNT(*) as count FROM products');
  if (prodRows[0].count === 0) {
    const imgDir = path.join(path.dirname(dbPath), '..', 'garments-pos', 'sample_images');
    const products = [
      { name: 'Premium Denim Jacket', cat: 'Jackets', brand: 'Bonanza', code: 'DJ-001', cost: 1200, sell: 2500, img: 'denim_jacket.svg' },
      { name: 'Classic Cotton Shirt', cat: 'Shirts', brand: 'Khaadi', code: 'CS-002', cost: 600, sell: 1500, img: 'cotton_shirt.svg' },
      { name: 'Slim Fit Jeans', cat: 'Jeans', brand: 'Sapphire', code: 'SJ-003', cost: 800, sell: 1800, img: 'slim_jeans.svg' },
      { name: 'Embroidered Kurta', cat: 'Kurtas', brand: 'Alkaram', code: 'EK-004', cost: 900, sell: 2200, img: 'kurta.svg' },
      { name: 'Linen Summer Suit', cat: 'Suits', brand: 'Gul Ahmed', code: 'LS-005', cost: 3500, sell: 7500, img: 'summer_suit.svg' },
      { name: 'Graphic Print T-Shirt', cat: 'T-Shirts', brand: 'Limelight', code: 'GT-006', cost: 300, sell: 800, img: 'tshirt.svg' },
      { name: 'Formal Dress Shirt', cat: 'Shirts', brand: 'Nishat', code: 'FD-007', cost: 700, sell: 1600, img: 'dress_shirt.svg' },
      { name: 'Cargo Pants', cat: 'Pants', brand: 'Generation', code: 'CP-008', cost: 750, sell: 1700, img: 'cargo_pants.svg' },
      { name: 'Silk Evening Dress', cat: 'Dresses', brand: 'Khaadi', code: 'SE-009', cost: 2000, sell: 5000, img: 'evening_dress.svg' },
      { name: 'Leather Belt', cat: 'Accessories', brand: 'Bonanza', code: 'LB-010', cost: 400, sell: 1000, img: 'leather_belt.svg' },
      { name: 'Woolen Sweater', cat: 'T-Shirts', brand: 'Gul Ahmed', code: 'WS-011', cost: 500, sell: 1200, img: 'sweater.svg' },
      { name: 'Chino Trouser', cat: 'Pants', brand: 'Sapphire', code: 'CT-012', cost: 650, sell: 1500, img: 'chino.svg' },
    ];

    const catMap = {};
    queryAll('SELECT id, name FROM categories').forEach(c => { catMap[c.name] = c.id; });
    const brandMap = {};
    queryAll('SELECT id, name FROM brands').forEach(b => { brandMap[b.name] = b.id; });

    const colors = ['Black', 'White', 'Blue', 'Grey', 'Navy', 'Maroon', 'Green', 'Brown'];
    const sizes = ['S', 'M', 'L', 'XL', 'XXL'];

    products.forEach(p => {
      const imgPath = path.join(imgDir, p.img);
      run('INSERT INTO products (name, category_id, brand_id, design_code, cost_price, selling_price, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [p.name, catMap[p.cat], brandMap[p.brand], p.code, p.cost, p.sell, imgPath]);

      const prodRow = queryOne('SELECT last_insert_rowid() as id');
      const pid = prodRow.id;

      const variantColors = colors.slice(0, 3 + Math.floor(Math.random() * 3));
      const variantSizes = sizes.slice(0, 3 + Math.floor(Math.random() * 2));

      variantColors.forEach(color => {
        variantSizes.forEach(size => {
          const sku = `${p.code}-${color.substring(0, 3).toUpperCase()}-${size}`;
          const barcode = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
          const qty = 5 + Math.floor(Math.random() * 45);
          run('INSERT INTO variants (product_id, sku, barcode, color, size, quantity, low_stock_threshold, cost_price, selling_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [pid, sku, barcode, color, size, qty, 5, p.cost, p.sell]);
        });
      });
    });

    const customers = [
      { name: 'Ahmed Khan', phone: '03001234567', email: 'ahmed@email.com', address: 'Lahore, Gulberg' },
      { name: 'Fatima Ali', phone: '03219876543', email: 'fatima@email.com', address: 'Karachi, DHA' },
      { name: 'Usman Malik', phone: '03335557777', email: 'usman@email.com', address: 'Islamabad, F-8' },
      { name: 'Sara Hussain', phone: '03451112233', email: 'sara@email.com', address: 'Rawalpindi, Satellite Town' },
      { name: 'Bilal Ahmed', phone: '03124448899', email: 'bilal@email.com', address: 'Faisalabad, Madina Town' },
    ];
    customers.forEach(c => {
      run('INSERT INTO customers (name, phone, email, address, preferred_sizes, preferred_colors) VALUES (?, ?, ?, ?, ?, ?)',
        [c.name, c.phone, c.email, c.address, 'M, L, XL', 'Black, Blue']);
    });

    run('INSERT INTO salespersons (name, phone, commission_rate, is_active) VALUES (?, ?, ?, ?)', ['Ali Raza', '03001112233', 3.0, 1]);
    run('INSERT INTO salespersons (name, phone, commission_rate, is_active) VALUES (?, ?, ?, ?)', ['Zain Abbas', '03214445566', 2.5, 1]);
    run('INSERT INTO salespersons (name, phone, commission_rate, is_active) VALUES (?, ?, ?, ?)', ['Hamza Tariq', '03337778899', 2.0, 1]);
  }

  saveDatabase();
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

function run(sql, params = []) {
  db.run(sql, params);
  saveDatabase();
}

function runNoSave(sql, params = []) {
  db.run(sql, params);
}

function queryOne(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let result = null;
  if (stmt.step()) {
    const columns = stmt.getColumnNames();
    const values = stmt.get();
    result = {};
    columns.forEach((col, i) => { result[col] = values[i]; });
  }
  stmt.free();
  return result;
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    const columns = stmt.getColumnNames();
    const values = stmt.get();
    const row = {};
    columns.forEach((col, i) => { row[col] = values[i]; });
    results.push(row);
  }
  stmt.free();
  return results;
}

function getDb() { return db; }

module.exports = { initializeDatabase, run, runNoSave, queryOne, queryAll, saveDatabase, getDb };
