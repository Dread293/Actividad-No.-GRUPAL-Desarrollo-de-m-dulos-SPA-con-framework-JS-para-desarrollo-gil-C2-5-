import axios from 'axios';

export const http = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json; charset=UTF-8' },
});

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const msg =
        (error.response?.data as { message?: string } | undefined)?.message ??
        (status ? `Error HTTP ${status}` : 'Error de red o tiempo agotado');
      return Promise.reject(new Error(msg));
    }
    return Promise.reject(error instanceof Error ? error : new Error('Error desconocido'));
  }
);