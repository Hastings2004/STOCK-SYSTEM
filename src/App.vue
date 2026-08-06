<script setup>
import { onMounted } from "vue";
import { RouterLink, RouterView, useRoute, useRouter } from "vue-router";
import { useAuthStore } from "./stores/auth";

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

onMounted(() => auth.fetchCurrentUser());

function logout() {
  auth.logout();
  router.push("/login");
}
</script>

<template>
  <div class="app-layout">
    <aside class="sidebar" v-if="!route.meta.public">
      <div class="sidebar-brand">
        <div class="sidebar-brand-icon">S</div>
        <h2>Stock System</h2>
      </div>
      <nav class="sidebar-nav">
        <RouterLink to="/" class="sidebar-link" :class="{ 'router-link-active': route.name === 'dashboard' }">
          <svg class="sidebar-link-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          Dashboard
        </RouterLink>
        <RouterLink to="/products" class="sidebar-link" :class="{ 'router-link-active': route.name === 'products' }">
          <svg class="sidebar-link-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          Products
        </RouterLink>
        <RouterLink to="/categories" class="sidebar-link" :class="{ 'router-link-active': route.name === 'categories' }">
          <svg class="sidebar-link-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
          Categories
        </RouterLink>
        <RouterLink to="/movements" class="sidebar-link" :class="{ 'router-link-active': route.name === 'movements' }">
          <svg class="sidebar-link-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Movements
        </RouterLink>
        <RouterLink to="/warehouses" class="sidebar-link" :class="{ 'router-link-active': route.name === 'warehouses' }">
          <svg class="sidebar-link-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
          Warehouses
        </RouterLink>
<RouterLink v-if="auth.isManager" to="/reports" class="sidebar-link" :class="{ 'router-link-active': route.name === 'reports' }">
          <svg class="sidebar-link-icon" xmlns="http://www.w3.org/200/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          Reports
        </RouterLink>
        <RouterLink v-if="auth.isManager" to="/approval-thresholds" class="sidebar-link" :class="{ 'router-link-active': route.name === 'approval_thresholds' }">
          <svg class="sidebar-link-icon" xmlns="http://www.w3.org/200/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
          Approval Thresholds
        </RouterLink>
      </nav>
      <div class="sidebar-footer">
        <span class="sidebar-user">{{ auth.user?.name || auth.user?.email }}</span>
        <span class="badge badge-info" style="margin-left: 0.5rem;">{{ auth.user?.role }}</span>
        <button class="sidebar-logout" @click="logout">Log out</button>
      </div>
    </aside>

    <div class="app-main">
      <header class="app-header" v-if="!route.meta.public">
        <span class="header-title">{{ route.meta.title || 'Stock System' }}</span>
        <span class="header-spacer"></span>
        <span class="header-user" v-if="auth.user">{{ auth.user.name || auth.user.email }}</span>
        <span class="badge badge-info" style="margin-left: 0.5rem;">{{ auth.user?.role }}</span>
        <button class="header-logout" @click="logout">Log out</button>
      </header>
      <main class="app-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>