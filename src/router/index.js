import { createRouter, createWebHistory } from "vue-router";
import Dashboard from "../views/Dashboard.vue";
import Products from "../views/Products.vue";
import Categories from "../views/Categories.vue";
import StockMovements from "../views/StockMovements.vue";
import Warehouses from "../views/Warehouses.vue";
import Reports from "../views/Reports.vue";
import ApprovalThresholds from "../views/ApprovalThresholds.vue";
import Login from "../views/Login.vue";
import Register from "../views/Register.vue";
import { useAuthStore } from "../stores/auth";

const routes = [
  { path: "/login", name: "login", component: Login, meta: { public: true, title: "Log In" } },
  { path: "/register", name: "register", component: Register, meta: { public: true, title: "Register" } },
  { path: "/", name: "dashboard", component: Dashboard, meta: { title: "Dashboard" } },
  { path: "/products", name: "products", component: Products, meta: { title: "Products" } },
  { path: "/categories", name: "categories", component: Categories, meta: { title: "Categories" } },
  { path: "/movements", name: "movements", component: StockMovements, meta: { title: "Stock Movements" } },
  { path: "/warehouses", name: "warehouses", component: Warehouses, meta: { title: "Warehouses" } },
  { path: "/reports", name: "reports", component: Reports, meta: { title: "Reports", manager_only: true } },
  { path: "/approval-thresholds", name: "approval_thresholds", component: ApprovalThresholds, meta: { title: "Approval Thresholds", manager_only: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Global navigation guard: runs before every route change.
// Anything not marked `meta: { public: true }` requires a logged-in user.
router.beforeEach((to) => {
  const auth = useAuthStore();
  if (!to.meta.public && !auth.isLoggedIn) {
    return { name: "login" };
  }
  if ((to.name === "login" || to.name === "register") && auth.isLoggedIn) {
    return { name: "dashboard" };
  }
  if (to.meta.manager_only && !auth.isManager) {
    return { name: "dashboard" };
  }
});

export default router;
