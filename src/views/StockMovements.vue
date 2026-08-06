<script setup>
import { onMounted, reactive } from "vue";
import { useStockStore } from "../stores/stock";
import { useAuthStore } from "../stores/auth";
import Pagination from "../components/Pagination.vue";

const stock = useStockStore();
const auth = useAuthStore();
const form = reactive({
  stock_item_id: "",
  movement_type: "receipt",
  quantity: 1,
  destination_warehouse_id: "",
  notes: "",
});

onMounted(() => {
  stock.fetchStockItems();
  stock.fetchWarehouses();
  stock.fetchMovements();
});

async function goToPage(page) {
  await stock.fetchMovements({ page, per: stock.movementPer });
}

async function submit() {
  const payload = { ...form };
  if (payload.movement_type !== "transfer") delete payload.destination_warehouse_id;
  await stock.recordMovement(payload);
  await stock.fetchMovements();
  form.quantity = 1;
  form.notes = "";
}

async function approve(movement) {
  await stock.approveMovement(movement.id);
}

async function reject(movement) {
  if (!confirm(`Reject movement for ${movement.stock_item.product.name}?`)) return;
  await stock.rejectMovement(movement.id);
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Stock Movements</h1>
      <p>Record inventory movements</p>
    </div>

    <div v-if="stock.error" class="alert alert-error">{{ stock.error }}</div>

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
          <label class="form-label" for="mov-notes">Notes</label>
          <input id="mov-notes" v-model="form.notes" class="form-input" placeholder="Optional notes" />
        </div>
        <button type="submit" class="btn btn-primary">Record</button>
      </form>
    </div>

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
              <th>Status</th>
              <th>By</th>
              <th>Approved By</th>
              <th>When</th>
              <th v-if="auth.isManager">Actions</th>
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
              <td>
                <span v-if="m.status === 'pending'" class="badge badge-warning">Pending Approval</span>
                <span v-else-if="m.status === 'approved'" class="badge badge-success">Approved</span>
                <span v-else class="badge badge-danger">Rejected</span>
              </td>
              <td>{{ m.performed_by || "—" }}</td>
              <td>{{ m.approved_by?.name || m.approved_by?.email || "—" }}</td>
              <td class="text-muted text-sm">{{ new Date(m.created_at).toLocaleString() }}</td>
              <td v-if="auth.isManager" class="actions">
                <button v-if="m.status === 'pending'" class="btn btn-sm btn-success" @click="approve(m)">Approve</button>
                <button v-if="m.status === 'pending'" class="btn btn-sm btn-danger" @click="reject(m)">Reject</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <Pagination
      :page="stock.movementPage"
      :total-pages="stock.movementTotalPages"
      :total="stock.movementTotal"
      :per="stock.movementPer"
      @page-change="goToPage"
    />
  </div>
</template>

<style scoped>
.actions { display: flex; gap: 0.5rem; }
</style>