import { defineStore } from "pinia";
import api from "../services/api";

export const useCategoryStore = defineStore("categories", {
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
        const { data } = await api.getCategories();
        this.items = data;
        console.log("Fetched categories:", data);
      } catch (e) {
        this.error = e.response?.data?.error || e.message;
      } finally {
        this.loading = false;
      }
    },
    async create(category) {
      const { data } = await api.createCategory(category);
      this.items.push(data);
      this.items.sort((a, b) => a.name.localeCompare(b.name));
      return data;
    },
    async update(id, category) {
      const { data } = await api.updateCategory(id, category);
      const idx = this.items.findIndex((c) => c.id === id);
      if (idx !== -1) this.items.splice(idx, 1, data);
      return data;
    },
    async delete(id) {
      await api.deleteCategory(id);
      this.items = this.items.filter((c) => c.id !== id);
    },
  },
});
