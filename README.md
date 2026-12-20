# CRUD Completo con Vue 3 + TypeScript y JSONPlaceholder

Aplicación web grupal que implementa operaciones **CRUD completas** (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`) consumiendo la API REST pública de [JSONPlaceholder](https://jsonplaceholder.typicode.com), aplicando tipado con TypeScript, manejo de estado centralizado con Pinia, enrutamiento con Vue Router y retroalimentación visual.

## Integrantes

* **Carlos Abraham Viza Huarachi** — `/posts` (`PostsView.vue`), detalle de post (`PostDetailView.vue`) y coordinación base (`api/`, `types/`, `router/`, `stores/`)
* **Gabriel Elvis Solano Cruz** — `/comments` (`CommentsView.vue`) y comentarios anidados en `PostDetailView.vue` (`/posts/:id/comments`)
* **Melany Abel Peralta** — `/users` (`UsersView.vue`) y componente de datos anidados (`UserNestedCard.vue`)
* **Liz Katherin Castro Arenas** — `/albums` (`AlbumsView.vue`)
* **Mihael Rodrigo Calvetty Maigua** — `/photos` (`PhotosView.vue`)
* **Yeltsin Pool Sardina Bautista** — `/todos` (`TodosView.vue`), `App.vue`, `useToast.ts`, `LoaderSpinner.vue`, `ErrorAlert.vue` y estado global/UI

## Tecnologías

* Vue 3 (Composition API) + TypeScript
* Vite
* Pinia (gestión de estado local / caché)
* Vue Router
* Axios

## Requisitos cumplidos

| Código | Descripción | Entidades / Alcance |
| :--- | :--- | :--- |
| **RF01** | CRUD completo (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`) y consultas anidadas | `/posts`, `/comments` y `/posts/:id/comments` |
| **RF02** | CRUD completo con visualización de datos anidados (`address`, `geo`, `company`) | `/users` |
| **RF03** | CRUD completo para el resto de recursos de JSONPlaceholder | `/albums`, `/photos`, `/todos` |
| **RF04** | Estados de carga, manejo de errores HTTP, validaciones de formulario y notificaciones visuales | Global en todas las vistas |

## Estrategia de estado local / caché (persistencia simulada)

JSONPlaceholder es una API de pruebas que **simula escrituras** (`POST`, `PUT`, `PATCH`, `DELETE`) respondiendo con códigos HTTP `200`/`201`, pero **no persiste los cambios en su base de datos**.

Para reflejar correctamente las operaciones en la interfaz sin perder consistencia:

1. **Carga inicial y caché en memoria:** al consultar cada entidad (`fetchAll`), el store de Pinia (`src/stores/resources.ts`) almacena los datos en estado reactivo y marca la entidad como cargada (`loaded[entity] = true`) para evitar recargas innecesarias que sobrescriban los cambios locales.
2. **Creación (`POST`):** se envía la petición real a JSONPlaceholder para validar el contrato y capturar errores HTTP; luego se asigna un `id` secuencial local (evitando colisiones con el ID fijo que devuelve el servidor) y se agrega el registro al inicio del arreglo reactivo.
3. **Actualización (`PUT`/`PATCH`) y eliminación (`DELETE`):** se ejecuta la petición HTTP para los registros existentes en el servidor y se actualiza/elimina el elemento directamente en el estado local de Pinia. Para registros creados únicamente en la sesión actual (IDs sintéticos), el cambio se refleja directo en memoria para evitar errores `404`/`500` del servidor falso.

## Estructura del proyecto

```text
src/
├── api/
│   └── http.ts                 # Instancia Axios + manejo centralizado de errores
├── types/
│   └── jsonplaceholder.ts      # Interfaces Post, CommentItem, User, Album, Photo, Todo
├── stores/
│   └── resources.ts            # Estado local / caché por entidad + acciones CRUD
├── composables/
│   └── useToast.ts             # Retroalimentación visual (éxito / error)
├── components/
│   ├── common/
│   │   ├── LoaderSpinner.vue
│   │   ├── ErrorAlert.vue
│   │   └── ConfirmModal.vue
│   └── users/
│       └── UserNestedCard.vue  # address, geo, company
├── views/
│   ├── PostsView.vue
│   ├── PostDetailView.vue
│   ├── CommentsView.vue
│   ├── UsersView.vue
│   ├── AlbumsView.vue
│   ├── PhotosView.vue
│   └── TodosView.vue
├── router/
│   └── index.ts
└── App.vue
