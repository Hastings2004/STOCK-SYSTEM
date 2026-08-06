import { defineStore } from "pinia";
import api from "../services/api";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: JSON.parse(localStorage.getItem("user") || "null"),
    token: localStorage.getItem("token") || null,
    error: null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    role: (state) => state.user?.role || null,
    isManager: (state) => ["manager", "admin"].includes(state.user?.role),
    isAdmin: (state) => state.user?.role === "admin",
  },

  actions: {
    async login(email, password) {
      this.error = null;
      try {
        const { data } = await api.login({ email, password });
        this._persist(data.user, data.token);
        return data.user;
      } catch (e) {
        this.error = e.response?.data?.error || "Login failed";
        throw e;
      }
    },

    async register(payload) {
      this.error = null;
      try {
        const { data } = await api.register(payload);
        this._persist(data.user, data.token);
        return data.user;
      } catch (e) {
        this.error = e.response?.data?.error || e.response?.data?.errors?.join(", ") || "Registration failed";
        throw e;
      }
    },

    async fetchCurrentUser() {
      if (!this.token) return;
      try {
        const { data } = await api.me();
        this.user = data;
        localStorage.setItem("user", JSON.stringify(data));
      } catch {
        this.logout();
      }
    },

    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    },

    _persist(user, token) {
      this.user = user;
      this.token = token;
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
    },
  },
});
