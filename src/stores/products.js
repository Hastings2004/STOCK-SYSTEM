import { defineStore } from "pinia";
import api from "../services/api";

export const useProductStore = defineStore("products", {
  state: () => ({
    items: [],
    loading: false,
    error: null,
  }),
  actions: {
    async fetchAll() {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await api.getProducts();
        this.items = data;
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
      } finally {
        this.loading = false;
      }
    },
    async create(product) {
      const { data } = await api.createProduct(product);
      this.items.push(data);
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
    },
  },
});
