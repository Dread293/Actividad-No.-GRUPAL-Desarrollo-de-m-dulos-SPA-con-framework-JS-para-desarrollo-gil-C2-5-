<script setup lang="ts">
defineProps<{
  open: boolean;
  title?: string;
  message: string;
}>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>

<template>
  <div v-if="open" class="modal-backdrop" @click.self="emit('cancel')">
    <div class="modal-card">
      <h3>{{ title ?? 'Confirmar acción' }}</h3>
      <p>{{ message }}</p>
      <div class="modal-actions">
        <button type="button" @click="emit('cancel')">Cancelar</button>
        <button type="button" @click="emit('confirm')">Confirmar</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: grid;
  place-items: center;
  z-index: 50;
}
.modal-card {
  background: #1e1e1e;
  color: #fff;
  padding: 1.25rem;
  border-radius: 8px;
  min-width: 280px;
  max-width: 420px;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>