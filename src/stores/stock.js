import { defineStore } from "pinia";
import api from "../services/api";

export const useStockStore = defineStore("stock", {
  state: () => ({
    warehouses: [],
    stockItems: [],
    movements: [],
    dashboard: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchDashboard() {
      const { data } = await api.getDashboardSummary();
      this.dashboard = data;
    },
    async fetchWarehouses() {
      const { data } = await api.getWarehouses();
      this.warehouses = data;
    },
    async createWarehouse(data) {
      const { data: warehouse } = await api.createWarehouse(data);
      this.warehouses.push(warehouse);
      this.warehouses.sort((a, b) => a.name.localeCompare(b.name));
      return warehouse;
    },
    async updateWarehouse(id, data) {
      const { data: warehouse } = await api.updateWarehouse(id, data);
      const idx = this.warehouses.findIndex((w) => w.id === id);
      if (idx !== -1) this.warehouses.splice(idx, 1, warehouse);
      return warehouse;
    },
    async deleteWarehouse(id) {
      await api.deleteWarehouse(id);
      this.warehouses = this.warehouses.filter((w) => w.id !== id);
    },
    async fetchStockItems(params = {}) {
      const { data } = await api.getStockItems(params);
      this.stockItems = data;
    },
    async fetchMovements(params = {}) {
      const { data } = await api.getStockMovements(params);
      this.movements = data;
    },
    async recordMovement(payload) {
      this.error = null;
      try {
        const { data } = await api.createStockMovement(payload);
        await this.fetchStockItems();
        return data;
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
        throw e;
      }
    },
  },
});
