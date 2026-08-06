<script setup>
import { onMounted } from "vue";
import { useStockStore } from "../stores/stock";

const stock = useStockStore();
onMounted(() => stock.fetchDashboard());
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Dashboard</h1>
      <p>Overview of your stock system</p>
    </div>

    <div v-if="stock.dashboard" class="card-grid">
      <div class="card card-stat">
        <span class="card-stat-label">Products</span>
        <span class="card-stat-value">{{ stock.dashboard.total_products }}</span>
      </div>
      <div class="card card-stat">
        <span class="card-stat-label">Warehouses</span>
        <span class="card-stat-value">{{ stock.dashboard.total_warehouses }}</span>
      </div>
      <div class="card card-stat warning">
        <span class="card-stat-label">Low Stock</span>
        <span class="card-stat-value">{{ stock.dashboard.low_stock_count }}</span>
      </div>
      <div class="card card-stat warning">
        <span class="card-stat-label">Expiring Soon (90d)</span>
        <span class="card-stat-value">{{ stock.dashboard.expiring_soon_count }}</span>
      </div>
      <div class="card card-stat danger">
        <span class="card-stat-label">Expired</span>
        <span class="card-stat-value">{{ stock.dashboard.expired_count }}</span>
      </div>
    </div>

    <div class="section">
      <h2 class="section-title">Recent Movements</h2>
      <div v-if="stock.dashboard" class="table-container">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Product</th>
              <th>Warehouse</th>
              <th>Qty</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in stock.dashboard.recent_movements" :key="m.id">
              <td>
                <span v-if="m.movement_type === 'receipt'" class="badge badge-success">Receipt</span>
                <span v-else-if="m.movement_type === 'issue'" class="badge badge-warning">Issue</span>
                <span v-else-if="m.movement_type === 'transfer'" class="badge badge-info">Transfer</span>
                <span v-else class="badge badge-secondary">{{ m.movement_type }}</span>
              </td>
              <td>{{ m.stock_item.product.name }}</td>
              <td>{{ m.stock_item.warehouse.name }}</td>
              <td>{{ m.quantity }}</td>
              <td class="text-muted text-sm">{{ new Date(m.created_at).toLocaleString() }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>