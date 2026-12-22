<script setup lang="ts">
defineProps<{ message: string }>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <div
    role="alert"
    class="flex items-center justify-between gap-4 rounded-lg bg-red-100 p-4 text-red-700"
  >
    <span>{{ message }}</span>
    <button
      type="button"
      class="font-semibold underline"
      @click="emit('close')"
    >
      Cerrar
    </button>
  </div>
</template>
