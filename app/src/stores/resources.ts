import { defineStore } from 'pinia';
import { http } from '../Api/http';
import type { Post, CommentItem, User, Album, Photo, Todo } from '../types/jsonplaceholder';

export type EntityKey = 'posts' | 'comments' | 'users' | 'albums' | 'photos' | 'todos';
export type UpdateMethod = 'put' | 'patch';

interface ResourcesState {
  posts: Post[];
  comments: CommentItem[];
  users: User[];
  albums: Album[];
  photos: Photo[];
  todos: Todo[];
  loaded: Record<EntityKey, boolean>;
  loading: boolean;
  error: string | null;
}

function nextLocalId(list: ReadonlyArray<{ id: number }>): number {
  return list.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Error inesperado al comunicar con JSONPlaceholder';
}

function sendUpdate(url: string, payload: unknown, method: UpdateMethod) {
  return method === 'put' ? http.put(url, payload) : http.patch(url, payload);
}

export const useResourcesStore = defineStore('resources', {
  state: (): ResourcesState => ({
    posts: [],
    comments: [],
    users: [],
    albums: [],
    photos: [],
    todos: [],
    loaded: {
      posts: false,
      comments: false,
      users: false,
      albums: false,
      photos: false,
      todos: false,
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchPosts(force = false): Promise<void> {
      if (this.loaded.posts && !force) return;
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get<Post[]>('/posts');
        this.posts = data;
        this.loaded.posts = true;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async createPost(payload: Omit<Post, 'id'>): Promise<Post | null> {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.post<Partial<Post>>('/posts', payload);
        const created: Post = {
          userId: data.userId ?? payload.userId,
          title: data.title ?? payload.title,
          body: data.body ?? payload.body,
          id: nextLocalId(this.posts),
        };
        this.posts.unshift(created);
        return created;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
        return null;
      } finally {
        this.loading = false;
      }
    },

    async updatePost(
      id: number,
      payload: Partial<Omit<Post, 'id'>>,
      method: UpdateMethod = 'patch'
    ): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 100) await sendUpdate(`/posts/${id}`, payload, method);
        this.posts = this.posts.map((p) => (p.id === id ? { ...p, ...payload } : p));
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async deletePost(id: number): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 100) await http.delete(`/posts/${id}`);
        this.posts = this.posts.filter((p) => p.id !== id);
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async fetchComments(force = false): Promise<void> {
      if (this.loaded.comments && !force) return;
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get<CommentItem[]>('/comments');
        this.comments = data;
        this.loaded.comments = true;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async fetchCommentsByPost(postId: number): Promise<CommentItem[]> {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get<CommentItem[]>(`/posts/${postId}/comments`);
        return data;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
        return [];
      } finally {
        this.loading = false;
      }
    },

    async createComment(payload: Omit<CommentItem, 'id'>): Promise<CommentItem | null> {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.post<Partial<CommentItem>>('/comments', payload);
        const created: CommentItem = {
          postId: data.postId ?? payload.postId,
          name: data.name ?? payload.name,
          email: data.email ?? payload.email,
          body: data.body ?? payload.body,
          id: nextLocalId(this.comments),
        };
        this.comments.unshift(created);
        return created;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
        return null;
      } finally {
        this.loading = false;
      }
    },

    async updateComment(
      id: number,
      payload: Partial<Omit<CommentItem, 'id'>>,
      method: UpdateMethod = 'patch'
    ): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 500) await sendUpdate(`/comments/${id}`, payload, method);
        this.comments = this.comments.map((c) => (c.id === id ? { ...c, ...payload } : c));
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async deleteComment(id: number): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 500) await http.delete(`/comments/${id}`);
        this.comments = this.comments.filter((c) => c.id !== id);
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async fetchUsers(force = false): Promise<void> {
      if (this.loaded.users && !force) return;
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get<User[]>('/users');
        this.users = data;
        this.loaded.users = true;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async createUser(payload: Omit<User, 'id'>): Promise<User | null> {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.post<Partial<User>>('/users', payload);
        const created: User = {
          name: data.name ?? payload.name,
          username: data.username ?? payload.username,
          email: data.email ?? payload.email,
          phone: data.phone ?? payload.phone,
          website: data.website ?? payload.website,
          address: data.address ?? payload.address,
          company: data.company ?? payload.company,
          id: nextLocalId(this.users),
        };
        this.users.unshift(created);
        return created;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
        return null;
      } finally {
        this.loading = false;
      }
    },

    async updateUser(
      id: number,
      payload: Partial<Omit<User, 'id'>>,
      method: UpdateMethod = 'patch'
    ): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 10) await sendUpdate(`/users/${id}`, payload, method);
        this.users = this.users.map((u) => (u.id === id ? { ...u, ...payload } : u));
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async deleteUser(id: number): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 10) await http.delete(`/users/${id}`);
        this.users = this.users.filter((u) => u.id !== id);
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async fetchAlbums(force = false): Promise<void> {
      if (this.loaded.albums && !force) return;
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get<Album[]>('/albums');
        this.albums = data;
        this.loaded.albums = true;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async createAlbum(payload: Omit<Album, 'id'>): Promise<Album | null> {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.post<Partial<Album>>('/albums', payload);
        const created: Album = {
          userId: data.userId ?? payload.userId,
          title: data.title ?? payload.title,
          id: nextLocalId(this.albums),
        };
        this.albums.unshift(created);
        return created;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
        return null;
      } finally {
        this.loading = false;
      }
    },

    async updateAlbum(
      id: number,
      payload: Partial<Omit<Album, 'id'>>,
      method: UpdateMethod = 'patch'
    ): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 100) await sendUpdate(`/albums/${id}`, payload, method);
        this.albums = this.albums.map((a) => (a.id === id ? { ...a, ...payload } : a));
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async deleteAlbum(id: number): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 100) await http.delete(`/albums/${id}`);
        this.albums = this.albums.filter((a) => a.id !== id);
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async fetchPhotos(force = false): Promise<void> {
      if (this.loaded.photos && !force) return;
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get<Photo[]>('/photos');
        this.photos = data;
        this.loaded.photos = true;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async createPhoto(payload: Omit<Photo, 'id'>): Promise<Photo | null> {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.post<Partial<Photo>>('/photos', payload);
        const created: Photo = {
          albumId: data.albumId ?? payload.albumId,
          title: data.title ?? payload.title,
          url: data.url ?? payload.url,
          thumbnailUrl: data.thumbnailUrl ?? payload.thumbnailUrl,
          id: nextLocalId(this.photos),
        };
        this.photos.unshift(created);
        return created;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
        return null;
      } finally {
        this.loading = false;
      }
    },

    async updatePhoto(
      id: number,
      payload: Partial<Omit<Photo, 'id'>>,
      method: UpdateMethod = 'patch'
    ): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 5000) await sendUpdate(`/photos/${id}`, payload, method);
        this.photos = this.photos.map((ph) => (ph.id === id ? { ...ph, ...payload } : ph));
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async deletePhoto(id: number): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 5000) await http.delete(`/photos/${id}`);
        this.photos = this.photos.filter((ph) => ph.id !== id);
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async fetchTodos(force = false): Promise<void> {
      if (this.loaded.todos && !force) return;
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.get<Todo[]>('/todos');
        this.todos = data;
        this.loaded.todos = true;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async createTodo(payload: Omit<Todo, 'id'>): Promise<Todo | null> {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await http.post<Partial<Todo>>('/todos', payload);
        const created: Todo = {
          userId: data.userId ?? payload.userId,
          title: data.title ?? payload.title,
          completed: data.completed ?? payload.completed,
          id: nextLocalId(this.todos),
        };
        this.todos.unshift(created);
        return created;
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
        return null;
      } finally {
        this.loading = false;
      }
    },

    async updateTodo(
      id: number,
      payload: Partial<Omit<Todo, 'id'>>,
      method: UpdateMethod = 'patch'
    ): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 200) await sendUpdate(`/todos/${id}`, payload, method);
        this.todos = this.todos.map((t) => (t.id === id ? { ...t, ...payload } : t));
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },

    async deleteTodo(id: number): Promise<void> {
      this.loading = true;
      this.error = null;
      try {
        if (id <= 200) await http.delete(`/todos/${id}`);
        this.todos = this.todos.filter((t) => t.id !== id);
      } catch (e: unknown) {
        this.error = getErrorMessage(e);
      } finally {
        this.loading = false;
      }
    },
  },
});