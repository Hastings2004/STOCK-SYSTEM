<script setup>
import { onMounted, reactive } from "vue";
import { useStockStore } from "../stores/stock";

const stock = useStockStore();
const form = reactive({
  stock_item_id: "",
  movement_type: "receipt",
  quantity: 1,
  destination_warehouse_id: "",
  performed_by: "",
  notes: "",
});

onMounted(() => {
  stock.fetchStockItems();
  stock.fetchWarehouses();
  stock.fetchMovements();
});

async function submit() {
  const payload = { ...form };
  if (payload.movement_type !== "transfer") delete payload.destination_warehouse_id;
  await stock.recordMovement(payload);
  await stock.fetchMovements();
  form.quantity = 1;
  form.notes = "";
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Stock Movements</h1>
      <p>Record inventory movements</p>
    </div>

    <div class="card mb-3">
      <form @submit.prevent="submit" class="form-row">
        <div class="form-group flex-1">
          <label class="form-label" for="mov-item">Batch</label>
          <select id="mov-item" v-model="form.stock_item_id" class="form-select" required>
            <option disabled value="">Select batch</option>
            <option v-for="s in stock.stockItems" :key="s.id" :value="s.id">
              {{ s.product?.name }} — {{ s.warehouse?.name }} — {{ s.batch_number }} (qty: {{ s.quantity }})
            </option>
          </select>
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="mov-type">Type</label>
          <select id="mov-type" v-model="form.movement_type" class="form-select">
            <option value="receipt">Receipt (stock in)</option>
            <option value="issue">Issue (stock out)</option>
            <option value="transfer">Transfer (to another warehouse)</option>
            <option value="adjustment">Adjustment (+/-)</option>
          </select>
        </div>
        <div v-if="form.movement_type === 'transfer'" class="form-group flex-1">
          <label class="form-label" for="mov-dest">Destination</label>
          <select id="mov-dest" v-model="form.destination_warehouse_id" class="form-select" required>
            <option disabled value="">Select warehouse</option>
            <option v-for="w in stock.warehouses" :key="w.id" :value="w.id">{{ w.name }}</option>
          </select>
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="mov-qty">Quantity</label>
          <input id="mov-qty" v-model.number="form.quantity" type="number" class="form-input" placeholder="Qty" required />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="mov-by">Performed By</label>
          <input id="mov-by" v-model="form.performed_by" class="form-input" placeholder="Name" />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="mov-notes">Notes</label>
          <input id="mov-notes" v-model="form.notes" class="form-input" placeholder="Optional notes" />
        </div>
        <button type="submit" class="btn btn-primary">Record</button>
      </form>
    </div>

    <p v-if="stock.error" class="alert alert-error">{{ stock.error }}</p>

    <div class="section">
      <h2 class="section-title">Movement History</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Product</th>
              <th>Warehouse</th>
              <th>Qty</th>
              <th>By</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in stock.movements" :key="m.id">
              <td>
                <span v-if="m.movement_type === 'receipt'" class="badge badge-success">Receipt</span>
                <span v-else-if="m.movement_type === 'issue'" class="badge badge-warning">Issue</span>
                <span v-else-if="m.movement_type === 'transfer'" class="badge badge-info">Transfer</span>
                <span v-else class="badge badge-secondary">{{ m.movement_type }}</span>
              </td>
              <td>{{ m.stock_item.product.name }}</td>
              <td>{{ m.stock_item.warehouse.name }}</td>
              <td>{{ m.quantity }}</td>
              <td>{{ m.performed_by || "—" }}</td>
              <td class="text-muted text-sm">{{ new Date(m.created_at).toLocaleString() }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.actions { display: flex; gap: 0.5rem; }
</style>