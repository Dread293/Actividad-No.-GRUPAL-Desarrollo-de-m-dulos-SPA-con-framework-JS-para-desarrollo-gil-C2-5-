<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useResourcesStore } from '../stores/resources';
import type { Address, Company, User } from '../types/jsonplaceholder';
import UserNestedCard from '../components/users/UserNestedCard.vue';

const store = useResourcesStore();
const search = ref('');
const editingId = ref<number | null>(null);
const confirmId = ref<number | null>(null);
const formVisible = ref(false);
const method = ref<'put' | 'patch'>('put');
const formError = ref('');

const emptyAddress = (): Address => ({
  street: '', suite: '', city: '', zipcode: '', geo: { lat: '', lng: '' },
});
const emptyCompany = (): Company => ({ name: '', catchPhrase: '', bs: '' });
const emptyForm = () => ({
  name: '', username: '', email: '', phone: '', website: '',
  address: emptyAddress(), company: emptyCompany(),
});
const form = reactive(emptyForm());

const filteredUsers = computed(() => {
  const term = search.value.trim().toLocaleLowerCase();
  if (!term) return store.users;
  return store.users.filter((user) => [
    user.id, user.name, user.username, user.email, user.phone, user.website,
    user.address.city, user.address.street, user.company.name,
  ].some((value) => String(value).toLocaleLowerCase().includes(term)));
});

function resetForm() {
  Object.assign(form, emptyForm());
  editingId.value = null;
  formError.value = '';
  method.value = 'put';
}
function openCreate() { resetForm(); formVisible.value = true; }
function openEdit(user: User) {
  resetForm();
  editingId.value = user.id;
  Object.assign(form, {
    name: user.name, username: user.username, email: user.email, phone: user.phone, website: user.website,
    address: { ...user.address, geo: { ...user.address.geo } },
    company: { ...user.company },
  });
  formVisible.value = true;
}
function validateForm(): boolean {
  if (![form.name, form.username, form.email, form.phone, form.website].every((value) => value.trim())) {
    formError.value = 'Completa nombre, usuario, correo, teléfono y sitio web.'; return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    formError.value = 'Ingresa un correo electrónico válido.'; return false;
  }
  const addressValues = [form.address.street, form.address.suite, form.address.city, form.address.zipcode, form.address.geo.lat, form.address.geo.lng];
  if (!addressValues.every((value) => value.trim())) { formError.value = 'Completa todos los datos de dirección y coordenadas.'; return false; }
  if (![form.company.name, form.company.catchPhrase, form.company.bs].every((value) => value.trim())) {
    formError.value = 'Completa todos los datos de la empresa.'; return false;
  }
  formError.value = ''; return true;
}
async function saveUser() {
  if (!validateForm()) return;
  const payload = {
    name: form.name.trim(), username: form.username.trim(), email: form.email.trim(),
    phone: form.phone.trim(), website: form.website.trim(),
    address: { street: form.address.street.trim(), suite: form.address.suite.trim(), city: form.address.city.trim(), zipcode: form.address.zipcode.trim(), geo: { lat: form.address.geo.lat.trim(), lng: form.address.geo.lng.trim() } },
    company: { name: form.company.name.trim(), catchPhrase: form.company.catchPhrase.trim(), bs: form.company.bs.trim() },
  };
  if (editingId.value === null) {
    const created = await store.createUser(payload);
    if (created) formVisible.value = false;
    else formError.value = store.error ?? 'No se pudo registrar el usuario.';
  } else {
    await store.updateUser(editingId.value, payload, method.value);
    if (!store.error) formVisible.value = false;
    else formError.value = store.error;
  }
}
async function deleteUser() {
  if (confirmId.value === null) return;
  await store.deleteUser(confirmId.value);
  if (!store.error) confirmId.value = null;
}
onMounted(() => { void store.fetchUsers(); });
</script>

<template>
  <section class="users-page">
    <header class="page-heading">
      <div><span class="eyebrow">GESTIÓN DE PERSONAS</span><h1>Usuarios</h1><p>Administra usuarios y consulta su información de dirección y empresa.</p></div>
      <div class="heading-stat"><strong>{{ store.users.length }}</strong><span>USUARIOS</span></div>
    </header>

    <div class="toolbar">
      <label class="search-box"><span>⌕</span><input v-model="search" type="search" placeholder="Buscar por nombre, correo, ciudad o empresa..." /></label>
      <button class="btn-primary" type="button" @click="openCreate">＋ Nuevo usuario</button>
      <button class="btn-light" type="button" :disabled="store.loading" @click="store.fetchUsers(true)">↻ Actualizar</button>
    </div>

    <div v-if="store.error" class="alert-error" role="alert">{{ store.error }}</div>

    <form v-if="formVisible" class="form-panel" @submit.prevent="saveUser">
      <div class="section-heading"><div><span class="eyebrow">{{ editingId === null ? 'NUEVO REGISTRO' : 'MODIFICAR REGISTRO' }}</span><h2>{{ editingId === null ? 'Registrar usuario' : `Editar usuario #${editingId}` }}</h2></div><button class="icon-close" type="button" aria-label="Cerrar formulario" @click="formVisible = false; resetForm()">×</button></div>
      <div class="form-grid">
        <label>Nombre completo<input v-model="form.name" maxlength="100" required placeholder="Nombre y apellido" /></label>
        <label>Nombre de usuario<input v-model="form.username" maxlength="60" required placeholder="usuario" /></label>
        <label>Correo electrónico<input v-model="form.email" type="email" required placeholder="correo@ejemplo.com" /></label>
        <label>Teléfono<input v-model="form.phone" maxlength="40" required placeholder="Teléfono" /></label>
        <label class="wide">Sitio web<input v-model="form.website" maxlength="100" required placeholder="www.ejemplo.com" /></label>
      </div>
      <div class="subheading"><h3>Dirección <small>address / geo</small></h3></div>
      <div class="form-grid">
        <label>Calle<input v-model="form.address.street" required /></label><label>Suite / Departamento<input v-model="form.address.suite" required /></label>
        <label>Ciudad<input v-model="form.address.city" required /></label><label>Código postal<input v-model="form.address.zipcode" required /></label>
        <label>Latitud<input v-model="form.address.geo.lat" required /></label><label>Longitud<input v-model="form.address.geo.lng" required /></label>
      </div>
      <div class="subheading"><h3>Empresa <small>company</small></h3></div>
      <div class="form-grid">
        <label>Nombre de empresa<input v-model="form.company.name" required /></label><label>Frase comercial<input v-model="form.company.catchPhrase" required /></label>
        <label class="wide">Actividad / rubro<input v-model="form.company.bs" required /></label>
      </div>
      <div v-if="editingId !== null" class="method-choice"><span>Método de actualización:</span><label><input v-model="method" type="radio" value="put" /> PUT (reemplazar)</label><label><input v-model="method" type="radio" value="patch" /> PATCH (modificar)</label></div>
      <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
      <div class="form-actions"><button class="btn-primary" type="submit" :disabled="store.loading">{{ store.loading ? 'Guardando...' : editingId === null ? 'Registrar usuario' : 'Guardar cambios' }}</button><button class="btn-light" type="button" @click="formVisible = false; resetForm()">Cancelar</button></div>
    </form>

    <div class="list-heading"><div><span class="eyebrow">DIRECTORIO</span><h2>Listado de usuarios</h2></div><span class="result-count">{{ filteredUsers.length }} resultados</span></div>
    <div v-if="store.loading && !store.users.length" class="state-box"><span class="spinner"></span>Cargando usuarios...</div>
    <div v-else-if="!filteredUsers.length" class="state-box"><strong>No hay usuarios para mostrar</strong><span>Prueba otra búsqueda o registra un usuario nuevo.</span></div>
    <div v-else class="users-grid">
      <article v-for="user in filteredUsers" :key="user.id" class="user-card">
        <div class="user-top"><div class="avatar">{{ user.name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase() }}</div><span class="user-id">USUARIO #{{ user.id }}</span></div>
        <h3>{{ user.name }}</h3><p class="username">@{{ user.username }}</p>
        <div class="contact-list"><a :href="`mailto:${user.email}`">✉ {{ user.email }}</a><span>☎ {{ user.phone }}</span><a :href="user.website.startsWith('http') ? user.website : `https://${user.website}`" target="_blank" rel="noopener noreferrer">↗ {{ user.website }}</a></div>
        <UserNestedCard :user="user" />
        <div class="card-actions"><button class="btn-edit" type="button" @click="openEdit(user)">Editar</button><button class="btn-delete" type="button" @click="confirmId = user.id">Eliminar</button></div>
      </article>
    </div>

    <div v-if="confirmId !== null" class="modal-backdrop" @click.self="confirmId = null">
      <div class="confirm-dialog"><span class="eyebrow">CONFIRMAR ACCIÓN</span><h2>¿Eliminar usuario?</h2><p>Se eliminará el usuario #{{ confirmId }} de la lista actual.</p><div class="form-actions"><button class="btn-light" type="button" @click="confirmId = null">Cancelar</button><button class="btn-danger" type="button" :disabled="store.loading" @click="deleteUser">Sí, eliminar</button></div></div>
    </div>
  </section>
</template>

<style scoped>
.users-page{--ink:#17243b;--muted:#718096;--line:#e7edf5;--blue:#315ee8;color:var(--ink);max-width:1120px;margin:0 auto;padding:12px 0 48px}.page-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;margin:12px 0 25px}.eyebrow{display:block;color:#8291aa;font-size:10px;font-weight:800;letter-spacing:1.5px;margin-bottom:7px}.page-heading h1{font-size:34px;line-height:1.15;font-weight:850;letter-spacing:-1px;margin:0}.page-heading p{color:var(--muted);font-size:14px;margin:9px 0 0}.heading-stat{display:flex;flex-direction:column;align-items:center;background:#edf2ff;border:1px solid #dce5ff;border-radius:15px;padding:12px 22px;color:var(--blue)}.heading-stat strong{font-size:25px}.heading-stat span{font-size:10px;font-weight:800}.toolbar{display:flex;align-items:center;gap:10px;margin-bottom:22px}.search-box{display:flex;align-items:center;gap:9px;flex:1;background:#fff;border:1px solid var(--line);border-radius:10px;padding:0 12px;color:#8492a8}.search-box span{font-size:22px}.search-box input{width:100%;border:0;outline:0;padding:12px 0;font:inherit;font-size:12px;color:var(--ink)}.btn-primary,.btn-light,.btn-edit,.btn-delete,.btn-danger{border:0;border-radius:8px;padding:10px 14px;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap}.btn-primary{background:var(--blue);color:white}.btn-primary:hover{background:#244dcc}.btn-light{background:#eef2f8;color:#455674}.btn-edit{background:#edf2ff;color:var(--blue)}.btn-delete{background:#fff0f0;color:#d34444}.btn-danger{background:#d34444;color:white}.btn-primary:disabled,.btn-light:disabled,.btn-danger:disabled{opacity:.55;cursor:not-allowed}.alert-error,.form-error{background:#fff0f0;border:1px solid #ffd4d4;color:#b52e36;padding:11px 14px;border-radius:9px;margin:12px 0;font-size:12px}.form-panel{background:#fff;border:1px solid var(--line);border-radius:15px;padding:22px;margin:20px 0 28px;box-shadow:0 5px 20px #20365b08}.section-heading,.list-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}.section-heading h2,.list-heading h2{font-size:19px;font-weight:800;margin:0}.icon-close{border:0;background:#f0f3f8;color:#53627a;border-radius:8px;width:30px;height:30px;font-size:21px;cursor:pointer}.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}.form-grid label{display:flex;flex-direction:column;gap:6px;color:#40516e;font-size:11px;font-weight:750}.form-grid input{box-sizing:border-box;width:100%;border:1px solid #dfe6f0;border-radius:8px;padding:10px 11px;font:inherit;font-size:12px;color:#26364f;background:#fbfcfe;outline:0}.form-grid input:focus{border-color:#829cf4;box-shadow:0 0 0 3px #315ee815}.wide{grid-column:1/-1}.subheading{border-top:1px solid #edf0f5;margin-top:19px;padding-top:14px;margin-bottom:12px}.subheading h3{font-size:13px;margin:0;color:#344563}.subheading small{font-size:9px;color:#8996aa;font-weight:600;margin-left:6px}.method-choice{display:flex;align-items:center;gap:15px;flex-wrap:wrap;margin-top:16px;font-size:11px;color:#52617a}.method-choice label{display:flex;align-items:center;gap:5px}.form-actions{display:flex;gap:9px;margin-top:15px}.list-heading{margin:28px 0 14px}.result-count{font-size:10px;font-weight:800;color:#536a9b;background:#f0f4fb;border-radius:20px;padding:7px 11px}.users-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.user-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px;box-shadow:0 4px 16px #20365b07;min-width:0}.user-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.avatar{width:39px;height:39px;display:grid;place-items:center;border-radius:12px;background:#edf2ff;color:#315ee8;font-size:12px;font-weight:900}.user-id{font-size:9px;letter-spacing:1px;font-weight:850;color:#91a0b5}.user-card h3{font-size:16px;font-weight:850;margin:0;color:#24334c}.username{font-size:11px;color:#8794a8;margin:3px 0 12px}.contact-list{display:grid;gap:7px;padding-bottom:13px;border-bottom:1px solid #eff2f7}.contact-list a,.contact-list span{font-size:11px;color:#5b6c86;text-decoration:none;overflow-wrap:anywhere}.contact-list a:hover{color:#315ee8}.card-actions{display:flex;gap:8px;margin-top:13px}.state-box{padding:40px 20px;text-align:center;color:#60718d;background:#fff;border:1px dashed #dce4ef;border-radius:13px;font-size:12px;display:flex;flex-direction:column;gap:7px}.state-box strong{color:#34445e}.spinner{display:inline-block;width:15px;height:15px;border:2px solid #dbe4ff;border-top-color:#315ee8;border-radius:50%;animation:spin .7s linear infinite;margin:0 auto 7px}@keyframes spin{to{transform:rotate(360deg)}}.modal-backdrop{position:fixed;inset:0;background:#17243b88;display:grid;place-items:center;padding:20px;z-index:100}.confirm-dialog{width:min(100%,390px);background:white;border-radius:16px;padding:25px;box-shadow:0 20px 60px #101c3540}.confirm-dialog h2{font-size:21px;font-weight:850;margin:0 0 8px}.confirm-dialog p{font-size:12px;color:var(--muted)}.confirm-dialog .form-actions{justify-content:flex-end}@media(max-width:760px){.users-grid{grid-template-columns:1fr}}@media(max-width:560px){.page-heading{align-items:flex-start}.page-heading h1{font-size:29px}.heading-stat{padding:9px 14px}.toolbar{flex-wrap:wrap}.search-box{flex-basis:100%}.toolbar button{flex:1}.form-panel{padding:16px}.form-grid{grid-template-columns:1fr}.wide{grid-column:auto}.method-choice{align-items:flex-start;flex-direction:column;gap:8px}}
</style>
