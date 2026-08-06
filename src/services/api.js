import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api/v1",
  headers: { "Content-Type": "application/json" },
});


api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default {
  // Auth
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),

  // Dashboard
  getDashboardSummary: () => api.get("/dashboard/summary"),

  // Categories
  getCategories: (params = {}) => api.get("/categories", { params }),
  getCategory: (id) => api.get(`/categories/${id}`),
  createCategory: (data) => api.post("/categories", { category: data }),
  updateCategory: (id, data) => api.put(`/categories/${id}`, { category: data }),
  deleteCategory: (id) => api.delete(`/categories/${id}`),

  // Warehouses
  getWarehouses: (params = {}) => api.get("/warehouses", { params }),
  getWarehouse: (id) => api.get(`/warehouses/${id}`),
  createWarehouse: (data) => api.post("/warehouses", { warehouse: data }),
  updateWarehouse: (id, data) => api.put(`/warehouses/${id}`, { warehouse: data }),
  deleteWarehouse: (id) => api.delete(`/warehouses/${id}`),

  // Products
  getProducts: (params = {}) => api.get("/products", { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  getLowStockProducts: () => api.get("/products/low_stock"),
  createProduct: (data) => api.post("/products", { product: data }),
  updateProduct: (id, data) => api.put(`/products/${id}`, { product: data }),
  deleteProduct: (id) => api.delete(`/products/${id}`),

  // Stock items (batches)
  getStockItems: (params = {}) => api.get("/stock_items", { params }),
  getExpiringSoon: (days = 90) => api.get("/stock_items/expiring_soon", { params: { days } }),
  createStockItem: (data) => api.post("/stock_items", { stock_item: data }),

  // Stock movements (receive / issue / transfer / adjust)
  getStockMovements: (params = {}) => api.get("/stock_movements", { params }),
  createStockMovement: (data) => api.post("/stock_movements", { stock_movement: data }),
  approveStockMovement: (id) => api.post(`/stock_movements/${id}/approve`),
  rejectStockMovement: (id) => api.post(`/stock_movements/${id}/reject`),

  // Reports
  getStockLevelsReport: () => api.get("/reports/stock_levels", { responseType: "blob" }),
  getMovementHistoryReport: () => api.get("/reports/movement_history", { responseType: "blob" }),
  getExpiredBatchesReport: () => api.get("/reports/expired_batches", { responseType: "blob" }),

  // Approval thresholds
  getApprovalThresholds: (params = {}) => api.get("/approval_thresholds", { params }),
  createApprovalThreshold: (data) => api.post("/approval_thresholds", { approval_threshold: data }),
  updateApprovalThreshold: (id, data) => api.put(`/approval_thresholds/${id}`, { approval_threshold: data }),
  deleteApprovalThreshold: (id) => api.delete(`/approval_thresholds/${id}`),

  // Expiry alerts
  checkExpiryAlerts: () => api.post("/expiry_alerts/check"),
};
