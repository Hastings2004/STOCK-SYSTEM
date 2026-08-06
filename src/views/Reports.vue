<script setup>
import { onMounted } from "vue";
import { useStockStore } from "../stores/stock";
import { useAuthStore } from "../stores/auth";

const stock = useStockStore();
const auth = useAuthStore();

onMounted(() => {});
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Reports</h1>
      <p>Export stock data for auditors and donors</p>
    </div>

    <div class="section">
      <h2 class="section-title">Stock Level Reports</h2>
      <div class="card">
        <p>Download a CSV of all current stock levels across products, warehouses, and batches.</p>
        <button class="btn btn-primary" @click="stock.fetchStockLevelsReport">Export Stock Levels (CSV)</button>
      </div>
    </div>

    <div class="section">
      <h2 class="section-title">Movement History</h2>
      <div class="card">
        <p>Download a CSV of all stock movements with approval status and audit trail.</p>
        <button class="btn btn-primary" @click="stock.fetchMovementHistoryReport">Export Movement History (CSV)</button>
      </div>
    </div>

    <div class="section">
      <h2 class="section-title">Expired Batches</h2>
      <div class="card">
        <p>Download a CSV of all expired stock batches for write-off tracking.</p>
        <button class="btn btn-primary" @click="stock.fetchExpiredBatchesReport">Export Expired Batches (CSV)</button>
      </div>
    </div>

    <p v-if="stock.error" class="alert alert-error">{{ stock.error }}</p>
  </div>
</template>
