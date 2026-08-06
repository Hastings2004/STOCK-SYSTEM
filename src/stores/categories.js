import { defineStore } from "pinia";
import api from "../services/api";

export const useCategoryStore = defineStore("categories", {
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
        const { data } = await api.getCategories({ page, per });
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
    async create(category) {
      const { data } = await api.createCategory(category);
      this.items.push(data);
      this.items.sort((a, b) => a.name.localeCompare(b.name));
      this.total += 1;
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
      this.total -= 1;
    },
  },
});