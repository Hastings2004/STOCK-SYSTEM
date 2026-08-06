<script setup>
import { onMounted, reactive, ref } from "vue";
import { useStockStore } from "../stores/stock";
import { useAuthStore } from "../stores/auth";
import Pagination from "../components/Pagination.vue";

const stock = useStockStore();
const auth = useAuthStore();
const form = reactive({ movement_type: "", threshold_quantity: 1, threshold_type: "quantity", warehouse_id: "" });
const editingId = ref(null);

onMounted(() => stock.fetchApprovalThresholds());

async function goToPage(page) {
  await stock.fetchApprovalThresholds({ page, per: stock.approvalThresholdPer });
}

async function submit() {
  stock.error = null;
  try {
    if (editingId.value) {
      await stock.updateApprovalThreshold(editingId.value, { ...form });
      editingId.value = null;
    } else {
      await stock.createApprovalThreshold({ ...form });
    }
    Object.assign(form, { movement_type: "", threshold_quantity: 1, threshold_type: "quantity", warehouse_id: "" });
  } catch (e) {
    stock.error = e.response?.data?.error || e.response?.data?.errors?.join(", ") || e.message;
  }
}

function startEdit(threshold) {
  editingId.value = threshold.id;
  Object.assign(form, {
    movement_type: threshold.movement_type,
    threshold_quantity: threshold.threshold_quantity,
    threshold_type: threshold.threshold_type,
    warehouse_id: threshold.warehouse_id || "",
  });
}

function cancelEdit() {
  editingId.value = null;
  Object.assign(form, { movement_type: "", threshold_quantity: 1, threshold_type: "quantity", warehouse_id: "" });
}

async function remove(threshold) {
  if (!confirm(`Delete threshold for "${threshold.movement_type}"? This cannot be undone.`)) return;
  try {
    await stock.deleteApprovalThreshold(threshold.id);
  } catch (e) {
    stock.error = e.response?.data?.error || e.message;
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Approval Thresholds</h1>
      <p>Configure quantity thresholds that require manager approval</p>
    </div>

    <div v-if="!auth.isManager" class="card mb-3">
      <p class="alert alert-error">Only managers and admins can manage approval thresholds.</p>
    </div>

    <div v-if="auth.isManager" class="card mb-3">
      <form @submit.prevent="submit" class="form-row">
        <div class="form-group flex-1">
          <label class="form-label" for="at-type">Movement Type</label>
          <select id="at-type" v-model="form.movement_type" class="form-select" required>
            <option disabled value="">Select type</option>
            <option value="issue">Issue</option>
            <option value="transfer">Transfer</option>
            <option value="adjustment">Adjustment</option>
          </select>
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="at-qty">Threshold Quantity</label>
          <input id="at-qty" v-model.number="form.threshold_quantity" type="number" class="form-input" min="1" required />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="at-wh">Warehouse</label>
          <select id="at-wh" v-model="form.warehouse_id" class="form-select">
            <option value="">All warehouses</option>
            <option v-for="w in stock.warehouses" :key="w.id" :value="w.id">{{ w.name }}</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary">
          {{ editingId ? "Update" : "Add Threshold" }}
        </button>
        <button v-if="editingId" type="button" class="btn btn-secondary" @click="cancelEdit">Cancel</button>
      </form>
    </div>

    <p v-if="stock.error" class="alert alert-error">{{ stock.error }}</p>
    <p v-if="stock.loading" class="loading"><span class="spinner"></span> Loading...</p>

    <div v-if="stock.approvalThresholds.length === 0 && !stock.loading" class="empty-state">
      <div class="empty-state-icon">⚙️</div>
      <p class="empty-state-text">No approval thresholds configured.</p>
    </div>

    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>Movement Type</th>
            <th>Threshold</th>
            <th>Warehouse</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in stock.approvalThresholds" :key="t.id">
            <td class="font-medium">{{ t.movement_type }}</td>
            <td>{{ t.threshold_quantity }} {{ t.threshold_type }}</td>
            <td>{{ t.warehouse?.name || "All warehouses" }}</td>
            <td v-if="auth.isManager" class="actions">
              <button class="btn btn-sm btn-secondary" @click="startEdit(t)">Edit</button>
              <button class="btn btn-sm btn-danger" @click="remove(t)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination
      v-if="auth.isManager"
      :page="stock.approvalThresholdPage"
      :total-pages="stock.approvalThresholdTotalPages"
      :total="stock.approvalThresholdTotal"
      :per="stock.approvalThresholdPer"
      @page-change="goToPage"
    />
  </div>
</template>