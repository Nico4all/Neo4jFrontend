import api from './axiosConfig';

export async function getVisitas() {
  const response = await api.get('/visitas');
  return response.data.data;
}

export async function getVisitaById(idVisita) {
  const response = await api.get(
    `/visitas/${encodeURIComponent(idVisita)}`
  );

  return response.data.data;
}

export async function getVisitasByUsuario(idUsuario) {
  const response = await api.get(
    `/visitas/usuario/${encodeURIComponent(idUsuario)}`
  );

  return response.data.data;
}

export async function getVisitasBySitio(pais, sitio) {
  const response = await api.get(
    `/visitas/sitio/${encodeURIComponent(pais)}/${encodeURIComponent(sitio)}`
  );

  return response.data.data;
}

export async function createVisita(data) {
  const response = await api.post('/visitas', data);
  return response.data.data;
}

export async function updateVisita(idVisita, data) {
  const response = await api.put(
    `/visitas/${encodeURIComponent(idVisita)}`,
    data
  );

  return response.data.data;
}

export async function deleteVisita(idVisita) {
  const response = await api.delete(
    `/visitas/${encodeURIComponent(idVisita)}`
  );

  return response.data;
}