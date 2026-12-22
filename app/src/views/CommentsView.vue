<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useResourcesStore } from '../stores/resources';
import type { CommentItem } from '../types/jsonplaceholder';

const store = useResourcesStore();
const search = ref('');
const filtroPost = ref('');
const editando = ref<number | null>(null);
const nombre = ref('');
const correo = ref('');
const contenido = ref('');
const postId = ref(1);
const pagina = ref(1);
const porPagina = 12;
const confirmarId = ref<number | null>(null);

onMounted(() => store.fetchComments());

const comentariosFiltrados = computed(() => {
  const texto = search.value.trim().toLocaleLowerCase();
  return store.comments.filter((item) => {
    const coincideTexto = !texto ||
      [item.name, item.email, item.body, String(item.id)]
        .some((valor) => valor.toLocaleLowerCase().includes(texto));
    const coincidePost = !filtroPost.value || item.postId === Number(filtroPost.value);
    return coincideTexto && coincidePost;
  });
});

const totalPaginas = computed(() => Math.max(1, Math.ceil(comentariosFiltrados.value.length / porPagina)));
const comentariosPagina = computed(() => {
  const inicio = (pagina.value - 1) * porPagina;
  return comentariosFiltrados.value.slice(inicio, inicio + porPagina);
});

function limpiarFormulario(): void {
  editando.value = null;
  nombre.value = '';
  correo.value = '';
  contenido.value = '';
  postId.value = 1;
}

function editar(item: CommentItem): void {
  editando.value = item.id;
  nombre.value = item.name;
  correo.value = item.email;
  contenido.value = item.body;
  postId.value = item.postId;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function guardar(): Promise<void> {
  if (!nombre.value.trim() || !correo.value.trim() || !contenido.value.trim()) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.value.trim())) return;
  if (!Number.isInteger(postId.value) || postId.value < 1) return;

  if (editando.value !== null) {
    await store.updateComment(editando.value, {
      postId: postId.value,
      name: nombre.value.trim(),
      email: correo.value.trim(),
      body: contenido.value.trim(),
    });
  } else {
    await store.createComment({
      postId: postId.value,
      name: nombre.value.trim(),
      email: correo.value.trim(),
      body: contenido.value.trim(),
    });
  }

  if (!store.error) {
    limpiarFormulario();
    pagina.value = 1;
  }
}

async function eliminar(): Promise<void> {
  if (confirmarId.value === null) return;
  await store.deleteComment(confirmarId.value);
  confirmarId.value = null;
  if (!store.error && comentariosPagina.value.length === 0 && pagina.value > 1) pagina.value--;
}
</script>

<template>
  <section class="comments-page">
    <header class="page-heading">
      <div>
        <span class="eyebrow">GESTIÓN DE CONTENIDO</span>
        <h1>Comentarios</h1>
        <p>Administra, busca y organiza los comentarios de las publicaciones.</p>
      </div>
      <div class="heading-stat"><strong>{{ store.comments.length }}</strong><span>comentarios</span></div>
    </header>

    <div class="comment-form panel">
      <div class="section-title">
        <div><span class="eyebrow">{{ editando !== null ? 'ACTUALIZACIÓN' : 'NUEVO REGISTRO' }}</span>
          <h2>{{ editando !== null ? 'Editar comentario' : 'Registrar comentario' }}</h2></div>
        <span class="form-badge">{{ editando !== null ? `#${editando}` : 'CRUD · POST' }}</span>
      </div>

      <form @submit.prevent="guardar">
        <div class="form-grid">
          <label>Publicación asociada
            <input v-model.number="postId" type="number" min="1" required />
          </label>
          <label>Nombre
            <input v-model="nombre" type="text" maxlength="100" placeholder="Nombre del autor" required />
          </label>
          <label class="full">Correo electrónico
            <input v-model="correo" type="email" maxlength="120" placeholder="correo@ejemplo.com" required />
          </label>
          <label class="full">Comentario
            <textarea v-model="contenido" rows="3" maxlength="1000" placeholder="Escribe el comentario..." required></textarea>
          </label>
        </div>
        <div class="form-actions">
          <button class="btn-primary" type="submit" :disabled="store.loading">
            {{ store.loading ? 'Procesando...' : editando !== null ? 'Guardar cambios' : 'Crear comentario' }}
          </button>
          <button v-if="editando !== null" class="btn-light" type="button" @click="limpiarFormulario">Cancelar</button>
        </div>
      </form>
    </div>

    <div v-if="store.error" class="alert-error" role="alert">{{ store.error }}</div>

    <div class="toolbar panel">
      <label class="search-field"><span>⌕</span><input v-model="search" @input="pagina = 1" placeholder="Buscar por nombre, correo, texto o ID..." /></label>
      <label class="filter-field">Filtrar por post
        <input v-model="filtroPost" @input="pagina = 1" type="number" min="1" placeholder="Todos" />
      </label>
      <button class="btn-light" type="button" @click="store.fetchComments(true)" :disabled="store.loading">↻ Actualizar</button>
    </div>

    <div class="list-heading">
      <div><span class="eyebrow">REGISTROS</span><h2>Listado de comentarios</h2></div>
      <span class="result-count">{{ comentariosFiltrados.length }} resultados</span>
    </div>

    <div v-if="store.loading && !store.comments.length" class="state-box"><span class="spinner"></span>Cargando comentarios...</div>
    <div v-else-if="!comentariosFiltrados.length" class="state-box empty-state">
      <strong>No se encontraron comentarios</strong><span>Prueba cambiando la búsqueda o registra un nuevo comentario.</span>
    </div>
    <div v-else class="comments-grid">
      <article v-for="item in comentariosPagina" :key="item.id" class="comment-card">
        <div class="card-top"><span class="comment-id">COMENTARIO #{{ item.id }}</span><span class="post-pill">POST {{ item.postId }}</span></div>
        <h3>{{ item.name }}</h3>
        <a :href="`mailto:${item.email}`">{{ item.email }}</a>
        <p>{{ item.body }}</p>
        <div class="card-actions">
          <button class="btn-edit" @click="editar(item)">Editar</button>
          <button class="btn-delete" @click="confirmarId = item.id">Eliminar</button>
        </div>
      </article>
    </div>

    <footer v-if="comentariosFiltrados.length" class="pagination">
      <span>Página {{ pagina }} de {{ totalPaginas }}</span>
      <div><button class="btn-light" :disabled="pagina <= 1" @click="pagina--">Anterior</button>
        <button class="btn-light" :disabled="pagina >= totalPaginas" @click="pagina++">Siguiente</button></div>
    </footer>

    <div v-if="confirmarId !== null" class="modal-backdrop" @click.self="confirmarId = null">
      <div class="confirm-dialog">
        <span class="eyebrow">CONFIRMAR ACCIÓN</span><h2>¿Eliminar comentario?</h2>
        <p>Esta acción quitará el comentario #{{ confirmarId }} de la lista.</p>
        <div class="form-actions"><button class="btn-light" @click="confirmarId = null">Cancelar</button>
          <button class="btn-danger" :disabled="store.loading" @click="eliminar">Sí, eliminar</button></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.comments-page{--ink:#17243b;--muted:#718096;--line:#e7edf5;--blue:#315ee8;color:var(--ink);text-align:left;max-width:1120px;margin:0 auto;padding:12px 0 48px}
.page-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;margin:12px 0 28px}.eyebrow{display:block;color:#7184a6;font-size:10px;font-weight:800;letter-spacing:1.6px;margin-bottom:7px}.page-heading h1{font-size:34px;line-height:1.15;font-weight:800;letter-spacing:-1px;margin:0;color:var(--ink)}.page-heading p{color:var(--muted);font-size:14px;margin-top:9px}.heading-stat{display:flex;flex-direction:column;align-items:center;background:#edf2ff;border:1px solid #dce5ff;border-radius:15px;padding:12px 22px;color:#315ee8}.heading-stat strong{font-size:25px}.heading-stat span{font-size:11px;font-weight:700}
.panel{background:#fff;border:1px solid var(--line);border-radius:15px;box-shadow:0 5px 20px #20365b08}.comment-form{padding:23px 25px;margin-bottom:20px}.section-title,.list-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}.section-title h2,.list-heading h2{font-size:19px;font-weight:750;color:var(--ink);margin:0}.form-badge,.result-count{font-size:11px;font-weight:700;color:#536a9b;background:#f0f4fb;border-radius:20px;padding:7px 11px}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 18px}.form-grid label,.filter-field{display:flex;flex-direction:column;gap:7px;color:#40516e;font-size:12px;font-weight:700}.form-grid .full{grid-column:1/-1}.form-grid input,.form-grid textarea,.filter-field input,.search-field input{width:100%;box-sizing:border-box;border:1px solid #dfe6f0;border-radius:9px;padding:11px 12px;font:inherit;font-size:13px;color:#26364f;background:#fbfcfe;outline:none}.form-grid input:focus,.form-grid textarea:focus,.filter-field input:focus,.search-field input:focus{border-color:#829cf4;box-shadow:0 0 0 3px #315ee815}.form-grid textarea{resize:vertical}.form-actions{display:flex;gap:9px;margin-top:17px}.btn-primary,.btn-light,.btn-edit,.btn-delete,.btn-danger{border:0;border-radius:8px;padding:10px 15px;font-size:12px;font-weight:750;cursor:pointer}.btn-primary{background:#315ee8;color:#fff}.btn-primary:hover{background:#244dcc}.btn-light{background:#eef2f8;color:#455674}.btn-edit{background:#edf2ff;color:#315ee8}.btn-delete,.btn-danger{background:#fff0f0;color:#d34444}.btn-danger{background:#d34444;color:#fff}.btn-primary:disabled,.btn-light:disabled,.btn-danger:disabled{opacity:.5;cursor:not-allowed}.alert-error{background:#fff0f0;border:1px solid #ffd4d4;color:#b52e36;padding:12px 15px;border-radius:9px;margin:14px 0;font-size:13px}
.toolbar{padding:13px;display:flex;align-items:center;gap:12px;margin:20px 0 28px}.search-field{display:flex;align-items:center;gap:9px;flex:1;color:#7184a6}.search-field span{font-size:23px}.search-field input{border:0;background:transparent;box-shadow:none!important}.filter-field{min-width:135px}.filter-field input{padding:9px}.list-heading{margin-bottom:15px}.comments-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.comment-card{background:#fff;border:1px solid var(--line);border-radius:13px;padding:18px 19px;box-shadow:0 4px 16px #20365b07;min-width:0}.card-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:13px}.comment-id{font-size:9px;font-weight:800;letter-spacing:1px;color:#8a98ad}.post-pill{font-size:9px;font-weight:800;color:#315ee8;background:#edf2ff;border-radius:20px;padding:5px 9px}.comment-card h3{font-size:15px;font-weight:800;margin:0 0 4px;color:#24334c}.comment-card a{font-size:11px;color:#4770dc;text-decoration:none}.comment-card p{font-size:12px;line-height:1.65;color:#68778e;margin:13px 0 17px;white-space:pre-wrap;overflow-wrap:anywhere}.card-actions{display:flex;gap:8px;border-top:1px solid #eff2f7;padding-top:12px}.pagination{display:flex;justify-content:space-between;align-items:center;margin-top:20px;color:#718096;font-size:12px}.pagination div{display:flex;gap:7px}.state-box{padding:42px 20px;text-align:center;color:#60718d;background:#fff;border:1px dashed #dce4ef;border-radius:13px;font-size:13px}.empty-state{display:flex;flex-direction:column;gap:7px}.empty-state strong{color:#34445e}.spinner{display:inline-block;width:15px;height:15px;border:2px solid #dbe4ff;border-top-color:#315ee8;border-radius:50%;animation:spin .7s linear infinite;vertical-align:middle;margin-right:9px}@keyframes spin{to{transform:rotate(360deg)}}.modal-backdrop{position:fixed;inset:0;background:#17243b88;display:grid;place-items:center;padding:20px;z-index:100}.confirm-dialog{width:min(100%,390px);background:white;border-radius:16px;padding:25px;box-shadow:0 20px 60px #101c3540}.confirm-dialog h2{font-size:21px;font-weight:800;color:var(--ink);margin:0 0 8px}.confirm-dialog p{font-size:13px;color:var(--muted)}.confirm-dialog .form-actions{justify-content:flex-end}@media(max-width:700px){.page-heading{align-items:flex-start}.page-heading h1{font-size:29px}.heading-stat{padding:9px 14px}.form-grid,.comments-grid{grid-template-columns:1fr}.form-grid .full{grid-column:auto}.toolbar{align-items:stretch;flex-wrap:wrap}.search-field{flex-basis:100%}.filter-field{flex:1}.comment-form{padding:18px}.pagination{gap:12px;flex-wrap:wrap}}
</style>
