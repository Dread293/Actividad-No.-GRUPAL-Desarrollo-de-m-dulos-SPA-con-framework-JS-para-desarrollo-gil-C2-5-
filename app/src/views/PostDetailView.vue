<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useResourcesStore } from '../stores/resources';
import type { CommentItem } from '../types/jsonplaceholder';

const route = useRoute();
const router = useRouter();
const store = useResourcesStore();

const nombre = ref('');
const correo = ref('');
const contenido = ref('');
const comentarios = ref<CommentItem[]>([]);
const cargandoComentarios = ref(false);
const editando = ref<number | null>(null);
const confirmarId = ref<number | null>(null);

const postId = computed(() => Number(route.params.id));
const post = computed(() => store.posts.find(item => item.id === postId.value));

onMounted(async () => {
  if (!store.loaded.posts) await store.fetchPosts();
  if (!store.loaded.comments) await store.fetchComments();
  await cargarComentarios();
});

watch(postId, cargarComentarios);

async function cargarComentarios(): Promise<void> {
  if (!Number.isInteger(postId.value) || postId.value < 1) {
    comentarios.value = [];
    return;
  }
  cargandoComentarios.value = true;
  comentarios.value = await store.fetchCommentsByPost(postId.value);
  cargandoComentarios.value = false;
}

function limpiarFormulario(): void {
  nombre.value = '';
  correo.value = '';
  contenido.value = '';
  editando.value = null;
}

function seleccionarComentario(item: CommentItem): void {
  editando.value = item.id;
  nombre.value = item.name;
  correo.value = item.email;
  contenido.value = item.body;
}

async function guardarComentario(): Promise<void> {
  if (!nombre.value.trim() || !correo.value.trim() || !contenido.value.trim()) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.value.trim())) return;

  if (editando.value !== null) {
    await store.updateComment(editando.value, {
      postId: postId.value,
      name: nombre.value.trim(),
      email: correo.value.trim(),
      body: contenido.value.trim(),
    });
    if (!store.error) {
      const actualizado = store.comments.find(item => item.id === editando.value);
      const index = comentarios.value.findIndex(item => item.id === editando.value);
      if (actualizado && index >= 0) comentarios.value[index] = { ...actualizado };
    }
  } else {
    const resultado = await store.createComment({
      postId: postId.value,
      name: nombre.value.trim(),
      email: correo.value.trim(),
      body: contenido.value.trim(),
    });
    if (resultado) comentarios.value.unshift(resultado);
  }

  if (!store.error) limpiarFormulario();
}

async function eliminarComentario(): Promise<void> {
  if (confirmarId.value === null) return;
  const id = confirmarId.value;
  await store.deleteComment(id);
  if (!store.error) comentarios.value = comentarios.value.filter(item => item.id !== id);
  confirmarId.value = null;
}
</script>

<template>
  <section class="detail-page">
    <button class="back-link" @click="router.push('/posts')">← Volver a publicaciones</button>

    <div v-if="post" class="post-card">
      <span class="eyebrow">PUBLICACIÓN #{{ post.id }}</span>
      <h1>{{ post.title }}</h1>
      <p>{{ post.body }}</p>
      <span class="author">Autor: Usuario {{ post.userId }}</span>
    </div>
    <div v-else class="post-card"><p>No se encontró la publicación.</p></div>

    <div v-if="post" class="comment-editor">
      <div class="eyebrow">{{ editando !== null ? 'EDITAR REGISTRO' : 'PARTICIPA EN LA CONVERSACIÓN' }}</div>
      <h2>{{ editando !== null ? 'Actualizar comentario' : 'Registrar comentario' }}</h2>
      <form @submit.prevent="guardarComentario">
        <div class="editor-grid">
          <label>Nombre<input v-model="nombre" required maxlength="100" placeholder="Nombre del autor" /></label>
          <label>Correo electrónico<input v-model="correo" type="email" required maxlength="120" placeholder="correo@ejemplo.com" /></label>
          <label class="full">Comentario<textarea v-model="contenido" rows="3" required maxlength="1000" placeholder="Escribe tu comentario..."></textarea></label>
        </div>
        <div class="editor-actions">
          <button class="primary" type="submit" :disabled="store.loading">{{ store.loading ? 'Procesando...' : editando !== null ? 'Guardar cambios' : 'Publicar comentario' }}</button>
          <button v-if="editando !== null" class="secondary" type="button" @click="limpiarFormulario">Cancelar</button>
        </div>
      </form>
      <p v-if="store.error" class="error-message">{{ store.error }}</p>
    </div>

    <div v-if="post" class="comments-section">
      <div class="comments-heading"><div><span class="eyebrow">CONVERSACIÓN</span><h2>Comentarios</h2></div><span class="count">{{ comentarios.length }} registros</span></div>
      <div v-if="cargandoComentarios" class="empty">Cargando comentarios...</div>
      <div v-else-if="!comentarios.length" class="empty">Esta publicación todavía no tiene comentarios.</div>
      <article v-for="item in comentarios" :key="item.id" class="comment-item">
        <div class="comment-avatar">{{ item.name.charAt(0).toUpperCase() }}</div>
        <div class="comment-content">
          <div class="comment-meta"><div><h3>{{ item.name }}</h3><a :href="`mailto:${item.email}`">{{ item.email }}</a></div><span>#{{ item.id }}</span></div>
          <p>{{ item.body }}</p>
          <div class="comment-actions"><button @click="seleccionarComentario(item)">Editar</button><button class="delete" @click="confirmarId = item.id">Eliminar</button></div>
        </div>
      </article>
    </div>

    <div v-if="confirmarId !== null" class="modal-backdrop" @click.self="confirmarId = null">
      <div class="confirm-box"><h3>¿Eliminar comentario?</h3><p>Se eliminará el comentario #{{ confirmarId }} de esta vista.</p>
        <div class="editor-actions"><button class="secondary" @click="confirmarId = null">Cancelar</button><button class="danger" :disabled="store.loading" @click="eliminarComentario">Eliminar</button></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.detail-page{max-width:900px;margin:0 auto;padding:10px 0 50px;text-align:left;color:#1d2a42}.back-link{border:0;background:none;color:#315ee8;font-weight:750;font-size:13px;cursor:pointer;margin:0 0 18px}.post-card,.comment-editor,.comment-item{background:#fff;border:1px solid #e7edf5;border-radius:15px;box-shadow:0 5px 20px #20365b08}.post-card{padding:28px;margin-bottom:22px}.eyebrow{display:block;font-size:10px;font-weight:800;letter-spacing:1.5px;color:#8090aa;margin-bottom:8px}.post-card h1{font-size:27px;font-weight:800;line-height:1.25;color:#1d2a42;margin:0 0 13px}.post-card>p{font-size:14px;line-height:1.8;color:#61718a}.author{display:block;margin-top:18px;color:#8794a8;font-size:11px}.comment-editor{padding:24px;margin-bottom:30px}.comment-editor h2,.comments-heading h2{font-size:20px;font-weight:800;color:#1d2a42;margin:0 0 18px}.editor-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.editor-grid label{display:flex;flex-direction:column;gap:7px;color:#40516e;font-size:12px;font-weight:700}.editor-grid .full{grid-column:1/-1}.editor-grid input,.editor-grid textarea{box-sizing:border-box;width:100%;border:1px solid #dfe6f0;border-radius:9px;padding:11px 12px;font:inherit;font-size:13px;outline:none;background:#fbfcfe}.editor-grid input:focus,.editor-grid textarea:focus{border-color:#829cf4;box-shadow:0 0 0 3px #315ee815}.editor-grid textarea{resize:vertical}.editor-actions{display:flex;gap:9px;margin-top:15px}.primary,.secondary,.danger{border:0;border-radius:8px;padding:10px 15px;font-size:12px;font-weight:750;cursor:pointer}.primary{background:#315ee8;color:#fff}.secondary{background:#eef2f8;color:#455674}.danger{background:#d34444;color:#fff}.primary:disabled,.danger:disabled{opacity:.5}.error-message{font-size:12px;color:#c33;margin-top:12px}.comments-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:15px}.comments-heading h2{margin:0}.count{font-size:11px;color:#627492;background:#edf2ff;padding:7px 11px;border-radius:20px;font-weight:700}.comment-item{display:flex;gap:14px;padding:18px;margin-bottom:12px}.comment-avatar{flex:0 0 38px;height:38px;border-radius:12px;background:#edf2ff;color:#315ee8;display:grid;place-items:center;font-weight:800}.comment-content{flex:1;min-width:0}.comment-meta{display:flex;justify-content:space-between;gap:10px}.comment-meta h3{font-size:14px;font-weight:800;color:#26364f;margin:0 0 3px}.comment-meta a{font-size:11px;color:#4770dc;text-decoration:none}.comment-meta>span{font-size:10px;color:#99a5b7}.comment-content>p{font-size:13px;line-height:1.7;color:#68778e;margin:12px 0;white-space:pre-wrap;overflow-wrap:anywhere}.comment-actions{display:flex;gap:13px}.comment-actions button{border:0;background:none;color:#315ee8;font-size:11px;font-weight:750;cursor:pointer;padding:0}.comment-actions .delete{color:#d34444}.empty{padding:28px;text-align:center;border:1px dashed #dce4ef;border-radius:12px;color:#718096;font-size:13px}.modal-backdrop{position:fixed;inset:0;background:#17243b88;display:grid;place-items:center;padding:20px;z-index:100}.confirm-box{width:min(100%,360px);background:#fff;border-radius:15px;padding:23px}.confirm-box h3{font-size:19px;font-weight:800;margin:0 0 8px}.confirm-box p{font-size:13px;color:#718096}.confirm-box .editor-actions{justify-content:flex-end}@media(max-width:650px){.post-card,.comment-editor{padding:19px}.editor-grid{grid-template-columns:1fr}.editor-grid .full{grid-column:auto}.post-card h1{font-size:23px}}
</style>
