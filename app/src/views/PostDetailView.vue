
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useResourcesStore } from '../stores/resources';
import type { CommentItem } from '../types/jsonplaceholder';

const route = useRoute();
const router = useRouter();
const store = useResourcesStore();

const nuevoNombre = ref('');
const nuevoEmail = ref('');
const nuevoComentario = ref('');

const comentarios = ref<CommentItem[]>([]);
const cargandoComentarios = ref(false);

const postId = computed(() => Number(route.params.id));

const post = computed(() => {
  return store.posts.find(item => item.id === postId.value);
});

onMounted(async () => {
  if (!store.loaded.posts) {
    await store.fetchPosts();
  }

  await cargarComentarios();
});

async function cargarComentarios(): Promise<void> {
  cargandoComentarios.value = true;

  comentarios.value = await store.fetchCommentsByPost(postId.value);

  cargandoComentarios.value = false;
}

async function registrarComentario(): Promise<void> {
  if (
    !nuevoNombre.value.trim() ||
    !nuevoEmail.value.trim() ||
    !nuevoComentario.value.trim()
  ) {
    alert('Completa todos los campos del comentario.');
    return;
  }

  const payload: Omit<CommentItem, 'id'> = {
    postId: postId.value,
    name: nuevoNombre.value,
    email: nuevoEmail.value,
    body: nuevoComentario.value
  };

  const resultado = await store.createComment(payload);

  if (!resultado) {
    alert(store.error ?? 'No se pudo registrar el comentario.');
    return;
  }

  comentarios.value.unshift(resultado);

  nuevoNombre.value = '';
  nuevoEmail.value = '';
  nuevoComentario.value = '';
}
</script>

<template>
  <section class="space-y-8">

    <!-- Volver -->
    <button
      @click="router.push('/posts')"
      class="text-indigo-600 hover:text-indigo-800 font-semibold"
    >
      ← Volver a publicaciones
    </button>

    <!-- Publicación -->
    <div v-if="post" class="bg-white rounded-xl shadow-md p-7">

      <span class="text-sm text-indigo-600 font-semibold">
        Publicación #{{ post.id }}
      </span>

      <h1 class="text-3xl font-bold text-gray-800 mt-3 mb-4">
        {{ post.title }}
      </h1>

      <p class="text-gray-600 leading-8">
        {{ post.body }}
      </p>

      <div class="mt-5 text-sm text-gray-400">
        Autor: Usuario {{ post.userId }}
      </div>

    </div>

    <div v-else class="bg-white rounded-xl p-6 text-gray-500">
      No se encontró la publicación.
    </div>

    <!-- Formulario de comentarios -->
    <div v-if="post" class="bg-white rounded-xl shadow-md p-6">

      <h2 class="text-xl font-bold text-gray-800 mb-5">
        Registrar comentario
      </h2>

      <form @submit.prevent="registrarComentario" class="space-y-4">

        <div>
          <label class="block font-medium mb-1">
            Nombre
          </label>

          <input
            v-model="nuevoNombre"
            type="text"
            required
            class="w-full border rounded-lg p-3"
            placeholder="Nombre del autor"
          />
        </div>

        <div>
          <label class="block font-medium mb-1">
            Correo electrónico
          </label>

          <input
            v-model="nuevoEmail"
            type="email"
            required
            class="w-full border rounded-lg p-3"
            placeholder="correo@ejemplo.com"
          />
        </div>

        <div>
          <label class="block font-medium mb-1">
            Comentario
          </label>

          <textarea
            v-model="nuevoComentario"
            rows="3"
            required
            class="w-full border rounded-lg p-3"
            placeholder="Escribe tu comentario"
          ></textarea>
        </div>

        <button
          type="submit"
          :disabled="store.loading"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
        >
          Registrar comentario
        </button>

      </form>
    </div>

    <!-- Comentarios -->
    <div v-if="post" class="space-y-4">

      <h2 class="text-2xl font-bold text-gray-800">
        Comentarios
      </h2>

      <p v-if="cargandoComentarios" class="text-indigo-600">
        Cargando comentarios...
      </p>

      <div
        v-for="comentario in comentarios"
        :key="comentario.id"
        class="bg-white rounded-xl shadow-sm p-5"
      >

        <h3 class="font-bold text-gray-800">
          {{ comentario.name }}
        </h3>

        <p class="text-sm text-indigo-600 mt-1">
          {{ comentario.email }}
        </p>

        <p class="text-gray-600 mt-3">
          {{ comentario.body }}
        </p>

      </div>

      <p
        v-if="!cargandoComentarios && comentarios.length === 0"
        class="text-gray-500"
      >
        Esta publicación todavía no tiene comentarios.
      </p>

    </div>

  </section>
</template>
