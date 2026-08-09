const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Image Picker
  pickImage: () => ipcRenderer.invoke('pick-image'),

  // Auth
  login: (data) => ipcRenderer.invoke('login', data),
  getUsers: () => ipcRenderer.invoke('get-users'),
  addUser: (data) => ipcRenderer.invoke('add-user', data),
  updateUser: (id, data) => ipcRenderer.invoke('update-user', id, data),
  deleteUser: (id) => ipcRenderer.invoke('delete-user', id),

  // Products
  getProducts: () => ipcRenderer.invoke('get-products'),
  addProduct: (data) => ipcRenderer.invoke('add-product', data),
  updateProduct: (id, data) => ipcRenderer.invoke('update-product', id, data),
  deleteProduct: (id) => ipcRenderer.invoke('delete-product', id),
  
  // Variants
  getVariants: (productId) => ipcRenderer.invoke('get-variants', productId),
  getAllVariants: () => ipcRenderer.invoke('get-all-variants'),
  addVariant: (data) => ipcRenderer.invoke('add-variant', data),
  updateVariant: (id, data) => ipcRenderer.invoke('update-variant', id, data),
  deleteVariant: (id) => ipcRenderer.invoke('delete-variant', id),
  generateVariants: (productId, colors, sizes) => ipcRenderer.invoke('generate-variants', productId, colors, sizes),
  searchVariantByBarcode: (barcode) => ipcRenderer.invoke('search-variant-barcode', barcode),
  updateStock: (id, qty) => ipcRenderer.invoke('update-stock', id, qty),
  getLowStockVariants: () => ipcRenderer.invoke('get-low-stock'),
  
  // Categories & Brands
  getCategories: () => ipcRenderer.invoke('get-categories'),
  addCategory: (name) => ipcRenderer.invoke('add-category', name),
  deleteCategory: (id) => ipcRenderer.invoke('delete-category', id),
  getBrands: () => ipcRenderer.invoke('get-brands'),
  addBrand: (name) => ipcRenderer.invoke('add-brand', name),
  deleteBrand: (id) => ipcRenderer.invoke('delete-brand', id),
  
  // Customers
  getCustomers: () => ipcRenderer.invoke('get-customers'),
  addCustomer: (data) => ipcRenderer.invoke('add-customer', data),
  updateCustomer: (id, data) => ipcRenderer.invoke('update-customer', id, data),
  deleteCustomer: (id) => ipcRenderer.invoke('delete-customer', id),
  getCustomerByPhone: (phone) => ipcRenderer.invoke('get-customer-phone', phone),
  
  // Salespersons
  getSalespersons: () => ipcRenderer.invoke('get-salespersons'),
  addSalesperson: (data) => ipcRenderer.invoke('add-salesperson', data),
  updateSalesperson: (id, data) => ipcRenderer.invoke('update-salesperson', id, data),
  deleteSalesperson: (id) => ipcRenderer.invoke('delete-salesperson', id),
  
  // Bills
  createBill: (data) => ipcRenderer.invoke('create-bill', data),
  getBills: (filters) => ipcRenderer.invoke('get-bills', filters),
  getBillById: (id) => ipcRenderer.invoke('get-bill-by-id', id),
  getBillItems: (billId) => ipcRenderer.invoke('get-bill-items', billId),
  
  // Promotions
  getPromotions: () => ipcRenderer.invoke('get-promotions'),
  addPromotion: (data) => ipcRenderer.invoke('add-promotion', data),
  updatePromotion: (id, data) => ipcRenderer.invoke('update-promotion', id, data),
  deletePromotion: (id) => ipcRenderer.invoke('delete-promotion', id),
  applyPromotions: (items, subtotal) => ipcRenderer.invoke('apply-promotions', items, subtotal),
  
  // Coupons
  getCoupons: () => ipcRenderer.invoke('get-coupons'),
  addCoupon: (data) => ipcRenderer.invoke('add-coupon', data),
  validateCoupon: (code, amount) => ipcRenderer.invoke('validate-coupon', code, amount),
  useCoupon: (id) => ipcRenderer.invoke('use-coupon', id),
  
  // Credit Notes
  createCreditNote: (data) => ipcRenderer.invoke('create-credit-note', data),
  getCreditNotes: (customerId) => ipcRenderer.invoke('get-credit-notes', customerId),
  useCreditNote: (id, billId) => ipcRenderer.invoke('use-credit-note', id, billId),
  getCustomerCreditBalance: (customerId) => ipcRenderer.invoke('get-customer-credit', customerId),
  
  // Returns
  createReturn: (data) => ipcRenderer.invoke('create-return', data),
  getReturns: () => ipcRenderer.invoke('get-returns'),
  
  // Reports
  getSalesReport: (startDate, endDate) => ipcRenderer.invoke('get-sales-report', startDate, endDate),
  getTopSelling: (limit) => ipcRenderer.invoke('get-top-selling', limit),
  getDeadStock: () => ipcRenderer.invoke('get-dead-stock'),
  getProfitReport: (startDate, endDate) => ipcRenderer.invoke('get-profit-report', startDate, endDate),
  getSalespersonCommission: (startDate, endDate) => ipcRenderer.invoke('get-salesperson-commission', startDate, endDate),
  getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
  getDailySales: (days) => ipcRenderer.invoke('get-daily-sales', days),
  
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  updateSettings: (data) => ipcRenderer.invoke('update-settings', data),
});
