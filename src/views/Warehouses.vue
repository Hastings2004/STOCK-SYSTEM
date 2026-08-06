<script setup>
import { onMounted, reactive, ref } from "vue";
import { useStockStore } from "../stores/stock";
import Pagination from "../components/Pagination.vue";

const stock = useStockStore();
const form = reactive({ name: "", location: "", facility_type: "" });
const editingId = ref(null);

onMounted(() => stock.fetchWarehouses());

async function goToPage(page) {
  await stock.fetchWarehouses(page, stock.warehousePer);
}

async function submit() {
  stock.error = null;
  try {
    if (editingId.value) {
      await stock.updateWarehouse(editingId.value, { ...form });
      editingId.value = null;
    } else {
      await stock.createWarehouse({ ...form });
    }
    Object.assign(form, { name: "", location: "", facility_type: "" });
  } catch (e) {
    stock.error = e.response?.data?.error || e.response?.data?.errors?.join(", ") || e.message;
  }
}

function startEdit(warehouse) {
  editingId.value = warehouse.id;
  Object.assign(form, {
    name: warehouse.name,
    location: warehouse.location,
    facility_type: warehouse.facility_type,
  });
}

function cancelEdit() {
  editingId.value = null;
  Object.assign(form, { name: "", location: "", facility_type: "" });
}

async function remove(warehouse) {
  if (!confirm(`Delete "${warehouse.name}"? This cannot be undone.`)) return;
  try {
    await stock.deleteWarehouse(warehouse.id);
  } catch (e) {
    stock.error = e.response?.data?.error || e.message;
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Warehouses</h1>
      <p>Manage warehouse locations</p>
    </div>

    <div class="card mb-3">
      <form @submit.prevent="submit" class="form-row">
        <div class="form-group flex-1">
          <label class="form-label" for="wh-name">Name</label>
          <input id="wh-name" v-model="form.name" class="form-input" placeholder="Warehouse name" required />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="wh-loc">Location</label>
          <input id="wh-loc" v-model="form.location" class="form-input" placeholder="Address or location" />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="wh-type">Type</label>
          <input id="wh-type" v-model="form.facility_type" class="form-input" placeholder="e.g. Cold Storage" />
        </div>
        <button type="submit" class="btn btn-primary">
          {{ editingId ? "Update" : "Add Warehouse" }}
        </button>
        <button v-if="editingId" type="button" class="btn btn-secondary" @click="cancelEdit">Cancel</button>
      </form>
    </div>

    <p v-if="stock.error" class="alert alert-error">{{ stock.error }}</p>

    <div v-if="stock.warehouses.length === 0" class="empty-state">
      <div class="empty-state-icon">🏭</div>
      <p class="empty-state-text">No warehouses yet. Add one above.</p>
    </div>

    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Location</th>
            <th>Type</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="w in stock.warehouses" :key="w.id">
            <td class="font-medium">{{ w.name }}</td>
            <td>{{ w.location || "—" }}</td>
            <td>{{ w.facility_type || "—" }}</td>
            <td class="actions">
              <button class="btn btn-sm btn-secondary" @click="startEdit(w)">Edit</button>
              <button class="btn btn-sm btn-danger" @click="remove(w)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination
      :page="stock.warehousePage"
      :total-pages="stock.warehouseTotalPages"
      :total="stock.warehouseTotal"
      :per="stock.warehousePer"
      @page-change="goToPage"
    />
  </div>
</template>

<style scoped>
.actions { display: flex; gap: 0.5rem; }
</style>