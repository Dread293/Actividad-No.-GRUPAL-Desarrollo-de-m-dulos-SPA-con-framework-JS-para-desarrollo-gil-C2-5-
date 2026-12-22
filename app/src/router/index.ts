import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: "/",
      redirect: "/posts",
    },
    {
      path: "/posts",
      name: "posts",
      component: () => import("../views/PostsView.vue"),
    },
    {
      path: "/posts/:id",
      name: "post-detail",
      component: () => import("../views/PostDetailView.vue"),
    },
    {
      path: "/comments",
      name: "comments",
      component: () => import("../views/CommentsView.vue"),
    },
    {
      path: "/photos",
      name: "photos",
      component: () => import("../views/PhotosView.vue"),
    },
    {
      path: "/todos",
      name: "todos",
      component: () => import("../views/TodosView.vue"),
    },
    {
  path: "/users",
  name: "users",
  component: () => import("../views/UsersView.vue"),
},

{
  path: '/albums',
  name: 'albums',
  component: () => import('../views/AlbumsView.vue'),
},
  ],
});

export default router;