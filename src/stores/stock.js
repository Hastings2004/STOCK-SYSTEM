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
    warehousePage: 1,
    warehousePer: 25,
    warehouseTotal: 0,
    warehouseTotalPages: 0,
    stockItemPage: 1,
    stockItemPer: 25,
    stockItemTotal: 0,
    stockItemTotalPages: 0,
    movementPage: 1,
    movementPer: 25,
    movementTotal: 0,
    movementTotalPages: 0,
    approvalThresholds: [],
    approvalThresholdPage: 1,
    approvalThresholdPer: 25,
    approvalThresholdTotal: 0,
    approvalThresholdTotalPages: 0,
  }),
  actions: {
    async fetchDashboard() {
      const { data } = await api.getDashboardSummary();
      this.dashboard = data;
    },
    async fetchWarehouses(page = 1, per = 25) {
      this.warehousePage = page;
      this.warehousePer = per;
      const { data } = await api.getWarehouses({ page, per });
      this.warehouses = data.data;
      this.warehouseTotal = data.meta.total;
      this.warehouseTotalPages = data.meta.total_pages;
      this.warehousePage = data.meta.page;
    },
    async createWarehouse(data) {
      const { data: warehouse } = await api.createWarehouse(data);
      this.warehouses.push(warehouse);
      this.warehouses.sort((a, b) => a.name.localeCompare(b.name));
      this.warehouseTotal += 1;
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
      this.warehouseTotal -= 1;
    },
    async fetchStockItems(params = {}) {
      const page = params.page || this.stockItemPage;
      const per = params.per || this.stockItemPer;
      const { data } = await api.getStockItems({ ...params, page, per });
      this.stockItems = data.data;
      this.stockItemTotal = data.meta.total;
      this.stockItemTotalPages = data.meta.total_pages;
      this.stockItemPage = data.meta.page;
    },
    async fetchMovements(params = {}) {
      const page = params.page || this.movementPage;
      const per = params.per || this.movementPer;
      const { data } = await api.getStockMovements({ ...params, page, per });
      this.movements = data.data;
      this.movementTotal = data.meta.total;
      this.movementTotalPages = data.meta.total_pages;
      this.movementPage = data.meta.page;
    },
    async recordMovement(payload) {
      this.error = null;
      try {
        const { data } = await api.createStockMovement(payload);
        await this.fetchMovements();
        return data;
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
        throw e;
      }
    },
    async approveMovement(id) {
      this.error = null;
      try {
        const { data } = await api.approveStockMovement(id);
        await this.fetchMovements();
        return data;
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
        throw e;
      }
    },
    async rejectMovement(id) {
      this.error = null;
      try {
        await api.rejectStockMovement(id);
        await this.fetchMovements();
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
        throw e;
      }
    },
    async checkExpiryAlerts() {
      this.error = null;
      try {
        await api.checkExpiryAlerts();
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
        throw e;
      }
    },
    downloadCsv(url, filename) {
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    async fetchStockLevelsReport() {
      const { data } = await api.getStockLevelsReport();
      const blob = new Blob([data], { type: "text/csv" });
      this.downloadCsv(URL.createObjectURL(blob), `stock-levels-${new Date().toISOString().slice(0,10)}.csv`);
    },
    async fetchMovementHistoryReport() {
      const { data } = await api.getMovementHistoryReport();
      const blob = new Blob([data], { type: "text/csv" });
      this.downloadCsv(URL.createObjectURL(blob), `movement-history-${new Date().toISOString().slice(0,10)}.csv`);
    },
    async fetchExpiredBatchesReport() {
      const { data } = await api.getExpiredBatchesReport();
      const blob = new Blob([data], { type: "text/csv" });
      this.downloadCsv(URL.createObjectURL(blob), `expired-batches-${new Date().toISOString().slice(0,10)}.csv`);
    },
    async fetchApprovalThresholds(params = {}) {
      const page = params.page || this.approvalThresholdPage;
      const per = params.per || this.approvalThresholdPer;
      const { data } = await api.getApprovalThresholds({ ...params, page, per });
      this.approvalThresholds = data.data;
      this.approvalThresholdTotal = data.meta.total;
      this.approvalThresholdTotalPages = data.meta.total_pages;
      this.approvalThresholdPage = data.meta.page;
    },
    async createApprovalThreshold(data) {
      const { data: threshold } = await api.createApprovalThreshold(data);
      this.approvalThresholds.push(threshold);
      this.approvalThresholdTotal += 1;
      return threshold;
    },
    async updateApprovalThreshold(id, data) {
      const { data: threshold } = await api.updateApprovalThreshold(id, data);
      const idx = this.approvalThresholds.findIndex((t) => t.id === id);
      if (idx !== -1) this.approvalThresholds.splice(idx, 1, threshold);
      return threshold;
    },
    async deleteApprovalThreshold(id) {
      await api.deleteApprovalThreshold(id);
      this.approvalThresholds = this.approvalThresholds.filter((t) => t.id !== id);
      this.approvalThresholdTotal -= 1;
    },
  },
});