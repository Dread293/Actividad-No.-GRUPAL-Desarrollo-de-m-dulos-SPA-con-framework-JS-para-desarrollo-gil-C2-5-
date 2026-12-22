<script setup lang="ts">
import type { User } from '../../types/jsonplaceholder';
defineProps<{ user: User }>();
</script>

<template>
  <section class="nested-card" aria-label="Datos adicionales del usuario">
    <div class="nested-section">
      <h4><span>⌖</span> Dirección</h4>
      <dl>
        <div><dt>Calle</dt><dd>{{ user.address.street }} {{ user.address.suite }}</dd></div>
        <div><dt>Ciudad</dt><dd>{{ user.address.city }}</dd></div>
        <div><dt>Código postal</dt><dd>{{ user.address.zipcode }}</dd></div>
        <div><dt>Coordenadas</dt><dd>{{ user.address.geo.lat }}, {{ user.address.geo.lng }}</dd></div>
      </dl>
    </div>
    <div class="nested-section company-section">
      <h4><span>▦</span> Empresa</h4>
      <dl>
        <div><dt>Nombre</dt><dd>{{ user.company.name }}</dd></div>
        <div><dt>Frase</dt><dd>{{ user.company.catchPhrase }}</dd></div>
        <div><dt>Actividad</dt><dd>{{ user.company.bs }}</dd></div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.nested-card{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:15px}.nested-section{background:#f7f9fd;border:1px solid #e8edf5;border-radius:11px;padding:13px;min-width:0}.nested-section h4{display:flex;align-items:center;gap:7px;margin:0 0 10px;color:#344563;font-size:12px;font-weight:800}.nested-section h4 span{color:#4569d8;font-size:16px}.nested-section dl{display:grid;gap:8px;margin:0}.nested-section dl div{min-width:0}.nested-section dt{font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:#8a97aa;font-weight:800;margin-bottom:2px}.nested-section dd{font-size:11px;color:#52617a;margin:0;overflow-wrap:anywhere;line-height:1.45}@media(max-width:560px){.nested-card{grid-template-columns:1fr}}
</style>
