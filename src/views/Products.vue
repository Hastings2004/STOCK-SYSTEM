<script setup>
import { onMounted, reactive, ref } from "vue";
import { useProductStore } from "../stores/products";
import { useCategoryStore } from "../stores/categories";
import { useAuthStore } from "../stores/auth";
import Pagination from "../components/Pagination.vue";

const store = useProductStore();
const categoryStore = useCategoryStore();
const auth = useAuthStore();
const form = reactive({ name: "", sku: "", category_id: "", unit: "units", reorder_level: 0, safety_stock: 0 });
const editingId = ref(null);

onMounted(() => {
  store.fetchAll();
  categoryStore.fetchAll();
});

async function goToPage(page) {
  await store.fetchAll(page, store.per);
}

async function submit() {
  store.error = null;
  try {
    if (editingId.value) {
      await store.update(editingId.value, { ...form });
      editingId.value = null;
    } else {
      await store.create({ ...form });
    }
    Object.assign(form, { name: "", sku: "", category_id: "", unit: "units", reorder_level: 0, safety_stock: 0 });
  } catch (e) {
    store.error = e.response?.data?.error || e.response?.data?.errors?.join(", ") || e.message;
  }
}

function startEdit(product) {
  editingId.value = product.id;
  Object.assign(form, {
    name: product.name,
    sku: product.sku,
    category_id: product.category_id,
    unit: product.unit,
    reorder_level: product.reorder_level,
    safety_stock: product.safety_stock || 0,
  });
}

function cancelEdit() {
  editingId.value = null;
  Object.assign(form, { name: "", sku: "", category_id: "", unit: "units", reorder_level: 0, safety_stock: 0 });
}

async function remove(product) {
  if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
  try {
    await store.delete(product.id);
  } catch (e) {
    store.error = e.response?.data?.error || e.message;
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Products</h1>
      <p>Manage your product catalog</p>
    </div>

    <div class="card mb-3">
      <form @submit.prevent="submit" class="form-row">
        <div class="form-group flex-1">
          <label class="form-label" for="prod-name">Name</label>
          <input id="prod-name" v-model="form.name" class="form-input" placeholder="Product name" required />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="prod-sku">SKU</label>
          <input id="prod-sku" v-model="form.sku" class="form-input" placeholder="SKU" required />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="prod-cat">Category</label>
          <select id="prod-cat" v-model="form.category_id" class="form-select" required>
            <option disabled value="">Select category</option>
            <option v-for="c in categoryStore.items" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="prod-unit">Unit</label>
          <input id="prod-unit" v-model="form.unit" class="form-input" placeholder="e.g. tablets" />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="prod-reorder">Reorder Level</label>
          <input id="prod-reorder" v-model.number="form.reorder_level" type="number" class="form-input" placeholder="0" />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="prod-safety">Safety Stock</label>
          <input id="prod-safety" v-model.number="form.safety_stock" type="number" class="form-input" placeholder="0" />
        </div>
        <button type="submit" class="btn btn-primary">
          {{ editingId ? "Update" : "Add Product" }}
        </button>
        <button v-if="editingId" type="button" class="btn btn-secondary" @click="cancelEdit">Cancel</button>
      </form>
    </div>

    <p v-if="store.error" class="alert alert-error">{{ store.error }}</p>
    <p v-if="store.loading" class="loading"><span class="spinner"></span> Loading...</p>

    <div v-if="store.items.length === 0 && !store.loading" class="empty-state">
      <div class="empty-state-icon">📦</div>
      <p class="empty-state-text">No products yet. Add one above.</p>
    </div>

    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>SKU</th>
            <th>Category</th>
            <th>Total Qty</th>
            <th>Reorder Level</th>
            <th>Safety Stock</th>
            <th>Low Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in store.items" :key="p.id" :class="{ low: p.low_stock }">
            <td class="font-medium">{{ p.name }}</td>
            <td><code>{{ p.sku }}</code></td>
            <td>{{ p.category?.name || "—" }}</td>
            <td>{{ p.total_quantity }} {{ p.unit }}</td>
            <td>{{ p.reorder_level }}</td>
            <td>{{ p.safety_stock || 0 }}</td>
            <td>
              <span v-if="p.low_stock" class="badge badge-danger">Low</span>
              <span v-else class="badge badge-success">OK</span>
            </td>
            <td class="actions">
              <button class="btn btn-sm btn-secondary" @click="startEdit(p)">Edit</button>
              <button v-if="auth.isManager" class="btn btn-sm btn-danger" @click="remove(p)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Pagination
      :page="store.page"
      :total-pages="store.totalPages"
      :total="store.total"
      :per="store.per"
      @page-change="goToPage"
    />
  </div>
</template>

<style scoped>
.low { background: var(--color-warning-light); }
.actions { display: flex; gap: 0.5rem; }
code { font-family: var(--font-mono); font-size: 0.85rem; background: var(--color-surface-alt); padding: 0.15rem 0.4rem; border-radius: 4px; }
</style>