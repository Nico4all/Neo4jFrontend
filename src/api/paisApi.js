import api from './axiosConfig';

export async function getPaises() {
  const response = await api.get('/paises');
  return response.data.data;
}

export async function getPaisByNombre(nombre) {
  const response = await api.get(`/paises/${encodeURIComponent(nombre)}`);
  return response.data.data;
}

export async function createPais(data) {
  const response = await api.post('/paises', data);
  return response.data.data;
}

export async function updatePais(nombre, data) {
  const response = await api.put(`/paises/${encodeURIComponent(nombre)}`, data);
  return response.data.data;
}

export async function deletePais(nombre) {
  const response = await api.delete(`/paises/${encodeURIComponent(nombre)}`);
  return response.data;
}