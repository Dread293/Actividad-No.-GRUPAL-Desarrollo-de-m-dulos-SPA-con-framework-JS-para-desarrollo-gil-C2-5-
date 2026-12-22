
<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-indigo-700 text-white p-5">
      <nav class="max-w-6xl mx-auto flex gap-6">
        <RouterLink to="/posts" class="font-bold">
          Publicaciones
        </RouterLink>
        <RouterLink to="/photos" class="font-bold">
          Fotos
        </RouterLink>
      </nav>
    </header>

    <main class="max-w-6xl mx-auto p-6">
      <RouterView />
    </main>
  </div>
</template>
