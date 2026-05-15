import api from './axiosConfig';

export async function getCiudades() {
  const response = await api.get('/ciudades');
  return response.data.data;
}

export async function getCiudadesByPais(pais) {
  const response = await api.get(`/ciudades/pais/${encodeURIComponent(pais)}`);
  return response.data.data;
}

export async function getCiudadByNombrePais(pais, nombre) {
  const response = await api.get(
    `/ciudades/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`
  );

  return response.data.data;
}

export async function createCiudad(data) {
  const response = await api.post('/ciudades', data);
  return response.data.data;
}

export async function updateCiudad(pais, nombre, data) {
  const response = await api.put(
    `/ciudades/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`,
    data
  );

  return response.data.data;
}

export async function deleteCiudad(pais, nombre) {
  const response = await api.delete(
    `/ciudades/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`
  );

  return response.data;
}