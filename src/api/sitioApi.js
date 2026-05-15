import api from './axiosConfig';

export async function getSitios() {
  const response = await api.get('/sitios');
  return response.data.data;
}

export async function getSitiosByPais(pais) {
  const response = await api.get(
    `/sitios/pais/${encodeURIComponent(pais)}`
  );

  return response.data.data;
}

export async function getSitiosByCiudad(pais, ciudad) {
  const response = await api.get(
    `/sitios/ciudad/${encodeURIComponent(pais)}/${encodeURIComponent(ciudad)}`
  );

  return response.data.data;
}

export async function getSitioByNombrePais(pais, nombre) {
  const response = await api.get(
    `/sitios/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`
  );

  return response.data.data;
}

export async function createSitio(data) {
  const response = await api.post('/sitios', data);
  return response.data.data;
}

export async function updateSitio(pais, nombre, data) {
  const response = await api.put(
    `/sitios/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`,
    data
  );

  return response.data.data;
}

export async function deleteSitio(pais, nombre) {
  const response = await api.delete(
    `/sitios/${encodeURIComponent(pais)}/${encodeURIComponent(nombre)}`
  );

  return response.data;
}