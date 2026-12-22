<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useResourcesStore } from "../stores/resources";
import { useToast } from "../composables/useToast";
import LoaderSpinner from "../components/common/LoaderSpinner.vue";
import ErrorAlert from "../components/common/ErrorAlert.vue";
import ConfirmModal from "../common/ConfirmModal.vue";
import type { Todo } from "../types/jsonplaceholder";

type Filtro = "todas" | "pendientes" | "completadas";

const store = useResourcesStore();
const toast = useToast();

const titulo = ref("");
const usuarioId = ref(1);
const completada = ref(false);
const editando = ref<number | null>(null);
const porEliminar = ref<number | null>(null);
const errorFormulario = ref("");

const busqueda = ref("");
const filtro = ref<Filtro>("todas");
const pagina = ref(1);
const porPagina = 10;

const filtradas = computed(() => {
  const texto = busqueda.value.trim().toLowerCase();
  return store.todos.filter((t) => {
    const coincideEstado =
      filtro.value === "todas" ||
      t.completed === (filtro.value === "completadas");
    return coincideEstado && t.title.toLowerCase().includes(texto);
  });
});

const totalPaginas = computed(() =>
  Math.max(1, Math.ceil(filtradas.value.length / porPagina)),
);
const visibles = computed(() => {
  const inicio = (pagina.value - 1) * porPagina;
  return filtradas.value.slice(inicio, inicio + porPagina);
});

watch([busqueda, filtro], () => (pagina.value = 1));
watch(totalPaginas, (total) => {
  if (pagina.value > total) pagina.value = total;
});

onMounted(() => {
  store.error = null; // limpia errores de otras vistas
  store.fetchTodos();
});

// Devuelve true si la operación salió bien
function avisar(mensaje: string): boolean {
  if (store.error) {
    toast.error(store.error);
    return false;
  }
  toast.success(mensaje);
  return true;
}

function limpiarFormulario(): void {
  titulo.value = "";
  usuarioId.value = 1;
  completada.value = false;
  editando.value = null;
  errorFormulario.value = "";
}

async function guardar(): Promise<void> {
  errorFormulario.value = "";

  if (titulo.value.trim().length < 3) {
    errorFormulario.value = "El título debe tener al menos 3 caracteres.";
    return;
  }
  if (!Number.isInteger(usuarioId.value) || usuarioId.value < 1) {
    errorFormulario.value =
      "El ID del usuario debe ser un entero mayor que cero.";
    return;
  }

  const datos = {
    userId: usuarioId.value,
    title: titulo.value.trim(),
    completed: completada.value,
  };

  if (editando.value !== null) {
    await store.updateTodo(editando.value, datos, "put");
    if (avisar("Tarea actualizada")) limpiarFormulario();
  } else {
    await store.createTodo(datos);
    if (avisar("Tarea creada")) {
      limpiarFormulario();
      busqueda.value = "";
      filtro.value = "todas";
      pagina.value = 1;
    }
  }
}

function editar(todo: Todo): void {
  titulo.value = todo.title;
  usuarioId.value = todo.userId;
  completada.value = todo.completed;
  editando.value = todo.id;
  errorFormulario.value = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function cambiarEstado(todo: Todo): Promise<void> {
  await store.updateTodo(todo.id, { completed: !todo.completed }, "patch");
  if (avisar("Estado actualizado") && editando.value === todo.id) {
    completada.value = !completada.value;
  }
}

async function confirmarEliminacion(): Promise<void> {
  const id = porEliminar.value;
  porEliminar.value = null;
  if (id === null) return;

  await store.deleteTodo(id);
  if (avisar("Tarea eliminada") && editando.value === id) limpiarFormulario();
}
</script>

<template>
  <section class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-800">Tareas</h1>

    <form
      class="space-y-4 rounded-xl bg-white p-6 shadow-md"
      novalidate
      @submit.prevent="guardar"
    >
      <h2 class="text-xl font-semibold text-gray-800">
        {{ editando !== null ? "Editar tarea" : "Registrar tarea" }}
      </h2>

      <label class="block font-medium text-gray-700">
        ID del usuario
        <input
          v-model.number="usuarioId"
          type="number"
          min="1"
          class="mt-1 w-full rounded-lg border p-3"
        />
      </label>

      <label class="block font-medium text-gray-700">
        Título
        <input
          v-model="titulo"
          type="text"
          maxlength="150"
          class="mt-1 w-full rounded-lg border p-3"
        />
      </label>

      <label class="flex items-center gap-2 text-gray-700">
        <input v-model="completada" type="checkbox" /> Completada
      </label>

      <p v-if="errorFormulario" role="alert" class="text-red-600">
        {{ errorFormulario }}
      </p>

      <div class="flex gap-3">
        <button
          type="submit"
          :disabled="store.loading"
          class="rounded-lg bg-indigo-600 px-5 py-3 text-white disabled:opacity-50"
        >
          {{ editando !== null ? "Guardar cambios" : "Crear tarea" }}
        </button>
        <button
          v-if="editando !== null"
          type="button"
          class="rounded-lg bg-gray-500 px-5 py-3 text-white"
          @click="limpiarFormulario"
        >
          Cancelar
        </button>
      </div>
    </form>

    <ErrorAlert
      v-if="store.error"
      :message="store.error"
      @close="store.error = null"
    />

    <div class="flex flex-col gap-3 sm:flex-row">
      <input
        v-model="busqueda"
        type="search"
        placeholder="Buscar por título"
        aria-label="Buscar por título"
        class="flex-1 rounded-lg border bg-white p-3"
      />
      <select
        v-model="filtro"
        aria-label="Filtrar por estado"
        class="rounded-lg border bg-white p-3"
      >
        <option value="todas">Todas</option>
        <option value="pendientes">Pendientes</option>
        <option value="completadas">Completadas</option>
      </select>
    </div>

    <LoaderSpinner v-if="store.loading" text="Procesando tareas..." />

    <button
      v-if="!store.loading && !store.loaded.todos"
      type="button"
      class="rounded-lg bg-indigo-600 px-5 py-3 text-white"
      @click="store.fetchTodos()"
    >
      Reintentar carga
    </button>

    <ul class="divide-y rounded-xl bg-white shadow-md">
      <li
        v-for="todo in visibles"
        :key="todo.id"
        class="flex flex-wrap items-center gap-3 p-4"
      >
        <input
          type="checkbox"
          :checked="todo.completed"
          :disabled="store.loading"
          :aria-label="`Completar tarea ${todo.id}`"
          @click.prevent="cambiarEstado(todo)"
        />
        <div class="min-w-0 flex-1">
          <p
            :class="
              todo.completed ? 'text-gray-400 line-through' : 'text-gray-800'
            "
          >
            {{ todo.title }}
          </p>
          <p class="text-sm text-gray-500">
            Tarea #{{ todo.id }}, usuario {{ todo.userId }}
          </p>
        </div>
        <button
          type="button"
          class="rounded-lg bg-yellow-500 px-4 py-2 text-white"
          @click="editar(todo)"
        >
          Editar
        </button>
        <button
          type="button"
          :disabled="store.loading"
          class="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-50"
          @click="porEliminar = todo.id"
        >
          Eliminar
        </button>
      </li>
      <li
        v-if="!store.loading && visibles.length === 0"
        class="p-6 text-center text-gray-500"
      >
        No hay tareas para mostrar.
      </li>
    </ul>

    <div class="flex items-center justify-center gap-4">
      <button
        type="button"
        :disabled="pagina === 1"
        class="rounded-lg border bg-white px-4 py-2 disabled:opacity-50"
        @click="pagina--"
      >
        Anterior
      </button>
      <span>Página {{ pagina }} de {{ totalPaginas }}</span>
      <button
        type="button"
        :disabled="pagina === totalPaginas"
        class="rounded-lg border bg-white px-4 py-2 disabled:opacity-50"
        @click="pagina++"
      >
        Siguiente
      </button>
    </div>

    <ConfirmModal
      :open="porEliminar !== null"
      title="Eliminar tarea"
      message="¿Deseas eliminar esta tarea?"
      @confirm="confirmarEliminacion"
      @cancel="porEliminar = null"
    />
  </section>
</template>
