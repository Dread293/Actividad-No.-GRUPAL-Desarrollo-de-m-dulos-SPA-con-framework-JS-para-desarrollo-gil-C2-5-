import { readonly, ref } from "vue";

export type ToastType = "success" | "error";

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

// Fuera de la función: todas las vistas comparten la misma lista
const toasts = ref<Toast[]>([]);
let nextId = 0;

function remove(id: number): void {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

function show(message: string, type: ToastType): void {
  const id = ++nextId;
  toasts.value.push({ id, message, type });
  setTimeout(() => remove(id), 3500);
}

export function useToast() {
  return {
    toasts: readonly(toasts),
    success: (message: string) => show(message, "success"),
    error: (message: string) => show(message, "error"),
    remove,
  };
}
