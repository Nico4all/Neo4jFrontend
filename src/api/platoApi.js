import api from './axiosConfig';

export async function getPlatos() {
  const response = await api.get('/platos');
  return response.data.data;
}

export async function getPlatosByPais(pais) {
  const response = await api.get(
    `/platos/pais/${encodeURIComponent(pais)}`
  );

  return response.data.data;
}

export async function getPlatosBySitio(pais, sitio) {
  const response = await api.get(
    `/platos/sitio/${encodeURIComponent(pais)}/${encodeURIComponent(sitio)}`
  );

  return response.data.data;
}

export async function getPlatoByNombrePais(pais, nombre) {
  const response = await api.get(
    `/platos/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`
  );

  return response.data.data;
}

export async function createPlato(data) {
  const response = await api.post('/platos', data);
  return response.data.data;
}

export async function updatePlato(pais, nombre, data) {
  const response = await api.put(
    `/platos/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`,
    data
  );

  return response.data.data;
}

export async function deletePlato(pais, nombre) {
  const response = await api.delete(
    `/platos/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`
  );

  return response.data;
}