<script setup>
import { onMounted, reactive, ref } from "vue";
import { useCategoryStore } from "../stores/categories";
import Pagination from "../components/Pagination.vue";

const store = useCategoryStore();
const form = reactive({ name: "", description: "" });
const editingId = ref(null);

onMounted(() => store.fetchAll());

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
    Object.assign(form, { name: "", description: "" });
  } catch (e) {
    store.error = e.response?.data?.error || e.response?.data?.errors?.join(", ") || e.message;
  }
}

function startEdit(category) {
  editingId.value = category.id;
  Object.assign(form, { name: category.name, description: category.description || "" });
}

function cancelEdit() {
  editingId.value = null;
  Object.assign(form, { name: "", description: "" });
}

async function remove(category) {
  if (!confirm(`Delete "${category.name}"? This cannot be undone.`)) return;
  try {
    await store.delete(category.id);
  } catch (e) {
    store.error = e.response?.data?.error || e.message;
  }
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1>Categories</h1>
      <p>Manage product categories</p>
    </div>

    <div class="card mb-3">
      <form @submit.prevent="submit" class="form-row">
        <div class="form-group flex-1">
          <label class="form-label" for="cat-name">Name</label>
          <input id="cat-name" v-model="form.name" class="form-input" placeholder="Category name" required />
        </div>
        <div class="form-group flex-1">
          <label class="form-label" for="cat-desc">Description</label>
          <input id="cat-desc" v-model="form.description" class="form-input" placeholder="Optional description" />
        </div>
        <button type="submit" class="btn btn-primary">
          {{ editingId ? "Update" : "Add Category" }}
        </button>
        <button v-if="editingId" type="button" class="btn btn-secondary" @click="cancelEdit">Cancel</button>
      </form>
    </div>

    <p v-if="store.error" class="alert alert-error">{{ store.error }}</p>
    <p v-if="store.loading" class="loading"><span class="spinner"></span> Loading...</p>

    <div v-if="store.items.length === 0 && !store.loading" class="empty-state">
      <div class="empty-state-icon">📁</div>
      <p class="empty-state-text">No categories yet. Add one above.</p>
    </div>

    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in store.items" :key="c.id">
            <td class="font-medium">{{ c.name }}</td>
            <td class="text-muted">{{ c.description || "—" }}</td>
            <td class="actions">
              <button class="btn btn-sm btn-secondary" @click="startEdit(c)">Edit</button>
              <button class="btn btn-sm btn-danger" @click="remove(c)">Delete</button>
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
.actions { display: flex; gap: 0.5rem; }
</style>