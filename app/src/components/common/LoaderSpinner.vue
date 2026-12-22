<script setup lang="ts">
defineProps<{ text?: string }>();
</script>

<template>
  <div
    role="status"
    class="flex flex-col items-center gap-3 p-6 text-indigo-600"
  >
    <div
      class="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"
    ></div>
    <span>{{ text ?? "Cargando..." }}</span>
  </div>
</template>
