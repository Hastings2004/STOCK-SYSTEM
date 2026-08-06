import { defineStore } from "pinia";
import api from "../services/api";

export const useProductStore = defineStore("products", {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    page: 1,
    per: 25,
    total: 0,
    totalPages: 0,
  }),
  actions: {
    async fetchAll(page = 1, per = 25) {
      this.loading = true;
      this.error = null;
      this.page = page;
      this.per = per;
      try {
        const { data } = await api.getProducts({ page, per });
        this.items = data.data;
        this.total = data.meta.total;
        this.totalPages = data.meta.total_pages;
        this.page = data.meta.page;
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
      } finally {
        this.loading = false;
      }
    },
    async create(product) {
      const { data } = await api.createProduct(product);
      this.items.push(data);
      this.total += 1;
      return data;
    },
    async update(id, product) {
      const { data } = await api.updateProduct(id, product);
      const idx = this.items.findIndex((p) => p.id === id);
      if (idx !== -1) this.items.splice(idx, 1, data);
      return data;
    },
    async delete(id) {
      await api.deleteProduct(id);
      this.items = this.items.filter((p) => p.id !== id);
      this.total -= 1;
    },
  },
});