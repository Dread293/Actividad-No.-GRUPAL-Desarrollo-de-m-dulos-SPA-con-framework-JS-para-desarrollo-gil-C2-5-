<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useResourcesStore, type UpdateMethod } from '../stores/resources';
import type { Photo } from '../types/jsonplaceholder';
import ConfirmModal from '../common/ConfirmModal.vue';

const almacen = useResourcesStore();
const { photos: fotos, loading: cargando, error } = storeToRefs(almacen);

const filtroAlbum = ref<string>('');
const textoBusqueda = ref<string>('');
const cantidadVisible = ref<number>(24);

const idEditando = ref<number | null>(null);
const metodoActualizacion = ref<UpdateMethod>('patch');
const formulario = reactive({
  albumId: 1,
  title: '',
  url: 'https://picsum.photos/seed/nuevo/600',
  thumbnailUrl: 'https://picsum.photos/seed/nuevo/150',
});


const fotoAEliminar = ref<Photo | null>(null);
const mensajeEstado = ref<string | null>(null);

const fotosFiltradas = computed(() => {
  const consulta = textoBusqueda.value.trim().toLowerCase();
  const albumNumero = filtroAlbum.value ? Number(filtroAlbum.value) : null;

  return fotos.value.filter((foto) => {
    const coincideAlbum =
      albumNumero === null || Number.isNaN(albumNumero) || foto.albumId === albumNumero;
    const coincideTitulo = !consulta || foto.title.toLowerCase().includes(consulta);
    return coincideAlbum && coincideTitulo;
  });
});

const fotosVisibles = computed(() => fotosFiltradas.value.slice(0, cantidadVisible.value));

onMounted(() => {
  void almacen.fetchPhotos();
});

function limpiarFormulario() {
  idEditando.value = null;
  metodoActualizacion.value = 'patch';
  formulario.albumId = filtroAlbum.value ? Number(filtroAlbum.value) || 1 : 1;
  formulario.title = '';
  formulario.url = 'https://picsum.photos/seed/nuevo/600';
  formulario.thumbnailUrl = 'https://picsum.photos/seed/nuevo/150';
}

function iniciarEdicion(foto: Photo) {
  idEditando.value = foto.id;
  formulario.albumId = foto.albumId;
  formulario.title = foto.title;
  formulario.url = foto.url;
  formulario.thumbnailUrl = foto.thumbnailUrl;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function guardarFormulario() {
  mensajeEstado.value = null;

  const datos: Omit<Photo, 'id'> = {
    albumId: Number(formulario.albumId) || 1,
    title: formulario.title.trim(),
    url: formulario.url.trim(),
    thumbnailUrl: formulario.thumbnailUrl.trim() || formulario.url.trim(),
  };

  if (!datos.title || !datos.url) {
    mensajeEstado.value = 'Completa al menos el título y la URL.';
    return;
  }

  if (idEditando.value === null) {
    const creada = await almacen.createPhoto(datos);
    if (creada && !almacen.error) {
      mensajeEstado.value = `Foto #${creada.id} creada.`;
      limpiarFormulario();
    }
  } else {
    const id = idEditando.value;
    await almacen.updatePhoto(id, datos, metodoActualizacion.value);
    if (!almacen.error) {
      mensajeEstado.value = `Foto #${id} actualizada (${metodoActualizacion.value.toUpperCase()}).`;
      limpiarFormulario();
    }
  }
}

function pedirConfirmacionEliminar(foto: Photo) {
  fotoAEliminar.value = foto;
}

async function confirmarEliminacion() {
  if (!fotoAEliminar.value) return;
  const objetivo = fotoAEliminar.value;
  fotoAEliminar.value = null;

  await almacen.deletePhoto(objetivo.id);
  if (!almacen.error) {
    if (idEditando.value === objetivo.id) limpiarFormulario();
    mensajeEstado.value = `Foto #${objetivo.id} eliminada.`;
  }
}
</script>

<template>
  <section class="vista-fotos">
    <header class="barra">
      <div>
        <h1>CRUD de Photos</h1>
        <p class="texto-suave">
          Mostrando {{ fotosVisibles.length }} de {{ fotosFiltradas.length }} filtradas
          ({{ fotos.length }} en el store)
        </p>
      </div>

      <button type="button" :disabled="cargando" @click="almacen.fetchPhotos(true)">
        Recargar API
      </button>
    </header>

    <p v-if="mensajeEstado" class="aviso aviso-ok">{{ mensajeEstado }}</p>
    <p v-if="error" class="aviso aviso-error">{{ error }}</p>

    <!-- CREAR / EDITAR -->
    <form class="tarjeta formulario" @submit.prevent="guardarFormulario">
      <h2>{{ idEditando === null ? 'Nueva foto' : `Editando foto #${idEditando}` }}</h2>

      <div class="campos">
        <label>
          Album ID
          <input v-model.number="formulario.albumId" type="number" min="1" required />
        </label>

        <label class="ancho-doble">
          Título
          <input v-model="formulario.title" type="text" placeholder="Título de la foto" required />
        </label>

        <label>
          URL (imagen grande)
          <input v-model="formulario.url" type="url" required />
        </label>

        <label>
          Thumbnail URL
          <input v-model="formulario.thumbnailUrl" type="url" />
        </label>

        <label v-if="idEditando !== null">
          Método HTTP
          <select v-model="metodoActualizacion">
            <option value="patch">PATCH</option>
            <option value="put">PUT</option>
          </select>
        </label>
      </div>

      <div v-if="formulario.thumbnailUrl || formulario.url" class="fila-previa">
        <img
          :src="formulario.thumbnailUrl || formulario.url"
          :alt="formulario.title || 'Vista previa'"
          class="miniatura-previa"
        />
        <span class="texto-suave">Vista previa del formulario</span>
      </div>

      <div class="acciones">
        <button type="submit" :disabled="cargando">
          {{ idEditando === null ? 'Crear foto' : 'Guardar cambios' }}
        </button>
        <button v-if="idEditando !== null" type="button" @click="limpiarFormulario">
          Cancelar edición
        </button>
      </div>
    </form>

    <!-- FILTROS -->
    <div class="tarjeta filtros">
      <input v-model="textoBusqueda" type="search" placeholder="Buscar por título..." />
      <input v-model="filtroAlbum" type="number" min="1" placeholder="Filtrar por albumId" />
      <select v-model.number="cantidadVisible">
        <option :value="12">12 visibles</option>
        <option :value="24">24 visibles</option>
        <option :value="60">60 visibles</option>
        <option :value="200">200 visibles</option>
      </select>
    </div>

    <!-- LISTADO -->
    <div v-if="cargando && fotos.length === 0" class="texto-suave">Cargando fotos...</div>

    <div class="cuadricula">
      <article v-for="foto in fotosVisibles" :key="foto.id" class="tarjeta tarjeta-foto">
        <img
          :src="foto.thumbnailUrl || foto.url"
          :alt="foto.title"
          loading="lazy"
          class="imagen-foto"
        />
        <div class="cuerpo-foto">
          <span class="etiqueta">#{{ foto.id }} · Álbum {{ foto.albumId }}</span>
          <h3 :title="foto.title">{{ foto.title }}</h3>
          <a :href="foto.url" target="_blank" rel="noreferrer" class="enlace">Ver URL original</a>
        </div>
        <div class="acciones">
          <button type="button" @click="iniciarEdicion(foto)">Editar</button>
          <button type="button" class="peligro" @click="pedirConfirmacionEliminar(foto)">
            Eliminar
          </button>
        </div>
      </article>
    </div>

    <!-- MODAL DE CONFIRMACIÓN -->
    <ConfirmModal
      :open="fotoAEliminar !== null"
      :title="fotoAEliminar ? `Eliminar foto #${fotoAEliminar.id}` : undefined"
      :message="fotoAEliminar?.title ?? ''"
      @confirm="confirmarEliminacion"
      @cancel="fotoAEliminar = null"
    />
  </section>
</template>

<style scoped>
.vista-fotos {
  display: grid;
  gap: 1rem;
  padding: 1rem;
}
.barra,
.acciones,
.fila-previa {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  justify-content: space-between;
}
.tarjeta {
  border: 1px solid #333;
  border-radius: 8px;
  padding: 0.85rem;
  background: #171717;
  color: #f3f3f3;
}
.campos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
  margin: 0.75rem 0;
}
label {
  display: grid;
  gap: 0.3rem;
  font-size: 0.875rem;
}
input,
select,
button {
  padding: 0.5rem 0.65rem;
  border-radius: 6px;
  border: 1px solid #444;
  background: #242424;
  color: #fff;
}
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr 140px;
  gap: 0.5rem;
}
.cuadricula {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0.85rem;
}
.tarjeta-foto {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.imagen-foto {
  width: 100%;
  height: 140px;
  object-fit: cover;
  border-radius: 6px;
  background: #242424;
}
.miniatura-previa {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 6px;
}
.cuerpo-foto h3 {
  margin: 0.35rem 0;
  font-size: 0.92rem;
  line-height: 1.3;
}
.etiqueta,
.texto-suave {
  font-size: 0.8rem;
  opacity: 0.8;
}
.enlace {
  font-size: 0.8rem;
  color: #7cc4fa;
}
.peligro {
  background: #7f1d1d;
  border-color: #991b1b;
}
.aviso {
  margin: 0;
  padding: 0.6rem 0.85rem;
  border-radius: 6px;
}
.aviso-ok {
  background: #14532d;
}
.aviso-error {
  background: #7f1d1d;
}
</style>