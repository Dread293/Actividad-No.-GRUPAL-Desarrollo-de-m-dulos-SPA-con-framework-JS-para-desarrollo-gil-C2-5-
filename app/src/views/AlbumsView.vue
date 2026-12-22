<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useResourcesStore } from '../stores/resources';
import type { Album } from '../types/jsonplaceholder';

const store = useResourcesStore();

const loading = ref(false);
const error = ref('');
const saving = ref(false);
const editingId = ref<number | null>(null);
const search = ref('');

const form = reactive({
  userId: 1,
  title: '',
});

const albums = computed(() => store.albums ?? []);
const filteredAlbums = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return albums.value;
  return albums.value.filter((album: Album) =>
    album.title.toLowerCase().includes(term) ||
    String(album.userId).includes(term) ||
    String(album.id).includes(term)
  );
});

const resetForm = () => {
  editingId.value = null;
  form.userId = 1;
  form.title = '';
};

const loadAlbums = async () => {
  loading.value = true;
  error.value = '';
  try {
    await store.fetchAlbums();
  } catch {
    error.value = 'No se pudieron cargar los álbumes. Intenta nuevamente.';
  } finally {
    loading.value = false;
  }
};

const saveAlbum = async () => {
  if (!form.title.trim() || !Number.isInteger(Number(form.userId)) || Number(form.userId) < 1) {
    error.value = 'Ingresa un título y un ID de usuario válido.';
    return;
  }

  saving.value = true;
  error.value = '';
  const payload = { userId: Number(form.userId), title: form.title.trim() };

  try {
    if (editingId.value !== null) {
      await store.updateAlbum(editingId.value, payload);
    } else {
      await store.createAlbum(payload);
    }
    resetForm();
  } catch {
    error.value = 'No se pudo guardar el álbum.';
  } finally {
    saving.value = false;
  }
};

const editAlbum = (album: Album) => {
  editingId.value = album.id;
  form.userId = album.userId;
  form.title = album.title;
  error.value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const removeAlbum = async (id: number) => {
  if (!window.confirm('¿Seguro que deseas eliminar este álbum?')) return;
  error.value = '';
  try {
    await store.deleteAlbum(id);
  } catch {
    error.value = 'No se pudo eliminar el álbum.';
  }
};

onMounted(loadAlbums);
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
    <header class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-sm font-semibold uppercase tracking-wider text-indigo-600">Gestión</p>
        <h1 class="text-3xl font-bold text-slate-900">Álbumes</h1>
        <p class="mt-1 text-slate-600">Administra los álbumes registrados en la API.</p>
      </div>
      <div class="rounded-xl bg-indigo-50 px-4 py-3 text-indigo-800">
        <span class="text-sm">Total de álbumes</span>
        <p class="text-2xl font-bold">{{ albums.length }}</p>
      </div>
    </header>

    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 class="mb-4 text-lg font-semibold text-slate-900">
        {{ editingId !== null ? 'Editar álbum' : 'Registrar álbum' }}
      </h2>
      <form class="grid gap-4 md:grid-cols-[140px_1fr_auto]" @submit.prevent="saveAlbum">
        <label class="text-sm font-medium text-slate-700">
          ID de usuario
          <input v-model.number="form.userId" type="number" min="1" required
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100">
        </label>
        <label class="text-sm font-medium text-slate-700">
          Título del álbum
          <input v-model="form.title" type="text" maxlength="120" required placeholder="Nombre del álbum"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100">
        </label>
        <div class="flex items-end gap-2">
          <button type="submit" :disabled="saving"
            class="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
            {{ saving ? 'Guardando...' : editingId !== null ? 'Actualizar' : 'Crear' }}
          </button>
          <button v-if="editingId !== null" type="button" @click="resetForm"
            class="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
            Cancelar
          </button>
        </div>
      </form>
    </section>

    <div v-if="error" role="alert" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {{ error }}
    </div>

    <section class="space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 class="text-xl font-bold text-slate-900">Listado de álbumes</h2>
        <input v-model="search" type="search" placeholder="Buscar por título, ID o usuario..."
          class="w-full rounded-lg border border-slate-300 px-3 py-2 sm:max-w-sm">
      </div>

      <div v-if="loading" class="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        Cargando álbumes...
      </div>
      <div v-else-if="filteredAlbums.length === 0" class="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        No se encontraron álbumes.
      </div>
      <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="album in filteredAlbums" :key="album.id"
          class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <div class="mb-3 flex items-center justify-between">
              <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Álbum #{{ album.id }}
              </span>
              <span class="text-xs text-slate-500">Usuario {{ album.userId }}</span>
            </div>
            <h3 class="break-words text-lg font-semibold text-slate-900">{{ album.title }}</h3>
          </div>
          <div class="mt-5 flex justify-end gap-2">
            <button type="button" @click="editAlbum(album)"
              class="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
              Editar
            </button>
            <button type="button" @click="removeAlbum(album.id)"
              class="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
              Eliminar
            </button>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>
