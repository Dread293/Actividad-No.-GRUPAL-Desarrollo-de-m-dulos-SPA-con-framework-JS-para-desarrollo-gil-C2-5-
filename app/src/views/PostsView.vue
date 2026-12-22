
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useResourcesStore } from '../stores/resources';

const store = useResourcesStore();
const router = useRouter();

const titulo = ref('');
const contenido = ref('');
const usuarioId = ref(1);

const editando = ref<number | null>(null);

onMounted(async () => {
  await store.fetchPosts();
});

function limpiarFormulario(): void {
  titulo.value = '';
  contenido.value = '';
  usuarioId.value = 1;
  editando.value = null;
}

async function guardarPost(): Promise<void> {
  if (!titulo.value.trim() || !contenido.value.trim()) {
    alert('Completa el título y el contenido.');
    return;
  }

  if (usuarioId.value < 1) {
    alert('El ID del usuario debe ser mayor que cero.');
    return;
  }

  if (editando.value !== null) {
    await store.updatePost(editando.value, {
      userId: usuarioId.value,
      title: titulo.value,
      body: contenido.value
    });
  } else {
    await store.createPost({
      userId: usuarioId.value,
      title: titulo.value,
      body: contenido.value
    });
  }

  if (store.error) {
    alert(store.error);
    return;
  }

  limpiarFormulario();
}

function seleccionarPost(id: number): void {
  const post = store.posts.find(item => item.id === id);

  if (!post) return;

  titulo.value = post.title;
  contenido.value = post.body;
  usuarioId.value = post.userId;
  editando.value = post.id;

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

async function eliminarPost(id: number): Promise<void> {
  const confirmar = confirm('¿Deseas eliminar esta publicación?');

  if (!confirmar) return;

  await store.deletePost(id);

  if (store.error) {
    alert(store.error);
  }
}

function verDetalle(id: number): void {
  router.push({
    name: 'post-detail',
    params: { id }
  });
}
</script>

<template>
  <section class="space-y-8">

    <!-- Encabezado -->
    <div>
      <h1 class="text-3xl font-bold text-gray-800">
        Publicaciones
      </h1>

      <p class="text-gray-500 mt-2">
        Administración de publicaciones con Vue 3, TypeScript y Pinia.
      </p>
    </div>

    <!-- Formulario -->
    <div class="bg-white rounded-xl shadow-md p-6">

      <h2 class="text-xl font-semibold text-gray-800 mb-5">
        {{ editando !== null ? 'Editar publicación' : 'Registrar publicación' }}
      </h2>

      <form @submit.prevent="guardarPost" class="space-y-4">

        <div>
          <label class="block font-medium text-gray-700 mb-1">
            ID del usuario
          </label>

          <input
            v-model.number="usuarioId"
            type="number"
            min="1"
            required
            class="w-full border rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>

        <div>
          <label class="block font-medium text-gray-700 mb-1">
            Título
          </label>

          <input
            v-model="titulo"
            type="text"
            required
            maxlength="150"
            placeholder="Escribe el título"
            class="w-full border rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>

        <div>
          <label class="block font-medium text-gray-700 mb-1">
            Contenido
          </label>

          <textarea
            v-model="contenido"
            required
            rows="4"
            placeholder="Escribe el contenido de la publicación"
            class="w-full border rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
          ></textarea>
        </div>

        <div class="flex gap-3">

          <button
            type="submit"
            :disabled="store.loading"
            class="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
          >
            {{ editando !== null ? 'Guardar cambios' : 'Crear publicación' }}
          </button>

          <button
            v-if="editando !== null"
            type="button"
            @click="limpiarFormulario"
            class="bg-gray-500 hover:bg-gray-600 text-white px-5 py-3 rounded-lg"
          >
            Cancelar
          </button>

        </div>
      </form>
    </div>

    <!-- Estado de carga -->
    <div v-if="store.loading" class="text-center p-6 text-indigo-600">
      Cargando publicaciones...
    </div>

    <!-- Error -->
    <div
      v-if="store.error"
      class="bg-red-100 text-red-700 p-4 rounded-lg"
    >
      {{ store.error }}
    </div>

    <!-- Lista -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

      <article
        v-for="post in store.posts"
        :key="post.id"
        class="bg-white rounded-xl shadow-md p-6 flex flex-col justify-between"
      >

        <div>
          <div class="flex justify-between items-center mb-3">
            <span class="text-sm text-indigo-600 font-semibold">
              Publicación #{{ post.id }}
            </span>

            <span class="text-sm text-gray-400">
              Usuario {{ post.userId }}
            </span>
          </div>

          <h3 class="text-xl font-bold text-gray-800 mb-3">
            {{ post.title }}
          </h3>

          <p class="text-gray-600 leading-relaxed">
            {{ post.body }}
          </p>
        </div>

        <div class="flex flex-wrap gap-2 mt-6">

          <button
            @click="verDetalle(post.id)"
            class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
          >
            Ver detalle
          </button>

          <button
            @click="seleccionarPost(post.id)"
            class="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"
          >
            Editar
          </button>

          <button
            @click="eliminarPost(post.id)"
            class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
          >
            Eliminar
          </button>

        </div>
      </article>

    </div>

    <div
      v-if="!store.loading && store.posts.length === 0"
      class="text-center text-gray-500 p-8"
    >
      No existen publicaciones registradas.
    </div>

  </section>
</template>
