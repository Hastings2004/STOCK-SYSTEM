<script setup>
defineProps({
  page: { type: Number, default: 1 },
  totalPages: { type: Number, default: 1 },
  total: { type: Number, default: 0 },
  per: { type: Number, default: 25 },
});

const emit = defineEmits(["page-change"]);

function goTo(p) {
  if (p >= 1 && p <= totalPages) emit("page-change", p);
}
</script>

<template>
  <div v-if="totalPages > 1" class="pagination">
    <span class="pagination-info">{{ total }} total</span>
    <button class="btn btn-sm btn-secondary" :disabled="page <= 1" @click="goTo(page - 1)">Prev</button>
    <span class="pagination-page">Page {{ page }} of {{ totalPages }}</span>
    <button class="btn btn-sm btn-secondary" :disabled="page >= totalPages" @click="goTo(page + 1)">Next</button>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 0;
  justify-content: center;
}
.pagination-info {
  color: var(--color-text-muted);
  font-size: 0.85rem;
}
.pagination-page {
  font-size: 0.85rem;
  font-weight: 500;
}
</style>