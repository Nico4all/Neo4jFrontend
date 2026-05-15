import api from './axiosConfig';

export async function getCategorias() {
  const response = await api.get('/categorias');
  return response.data.data;
}

export async function getCategoriaByNombre(nombre) {
  const response = await api.get(
    `/categorias/${encodeURIComponent(nombre)}`
  );

  return response.data.data;
}

export async function createCategoria(data) {
  const response = await api.post('/categorias', data);
  return response.data.data;
}

export async function updateCategoria(nombre, data) {
  const response = await api.put(
    `/categorias/${encodeURIComponent(nombre)}`,
    data
  );

  return response.data.data;
}

export async function deleteCategoria(nombre) {
  const response = await api.delete(
    `/categorias/${encodeURIComponent(nombre)}`
  );

  return response.data;
}