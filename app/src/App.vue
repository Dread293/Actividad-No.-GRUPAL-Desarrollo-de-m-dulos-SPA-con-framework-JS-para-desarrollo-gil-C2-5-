<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from "vue-router";
import { useToast } from "./composables/useToast";

const router = useRouter();
const { toasts, remove } = useToast();

// Cada enlace aparece solo cuando su ruta (name) existe en el router
const enlaces = [
  { name: "posts", texto: "Publicaciones" },
  { name: "comments", texto: "Comentarios" },
  { name: "users", texto: "Usuarios" },
  { name: "albums", texto: "Álbumes" },
  { name: "photos", texto: "Fotos" },
  { name: "todos", texto: "Tareas" },
].filter((enlace) => router.hasRoute(enlace.name));
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-indigo-700 p-5 text-white">
      <nav class="mx-auto flex max-w-6xl flex-wrap gap-6">
        <RouterLink
          v-for="enlace in enlaces"
          :key="enlace.name"
          :to="{ name: enlace.name }"
          class="font-bold"
          active-class="underline underline-offset-8"
        >
          {{ enlace.texto }}
        </RouterLink>
        <RouterLink to="/photos" class="font-bold">
          Fotos
        </RouterLink>
      </nav>
    </header>

    <main class="mx-auto max-w-6xl p-6">
      <RouterView />
    </main>

    <div class="fixed right-4 bottom-4 z-40 space-y-2" aria-live="polite">
      <button
        v-for="t in toasts"
        :key="t.id"
        type="button"
        class="block rounded-lg px-5 py-3 text-white shadow-lg"
        :class="t.type === 'success' ? 'bg-green-600' : 'bg-red-600'"
        @click="remove(t.id)"
      >
        {{ t.message }}
      </button>
    </div>
  </div>
</template>
