import api from './axiosConfig';

export async function getPersonas() {
  const response = await api.get('/personas');
  return response.data.data;
}

export async function getPersonaByNombre(nombre) {
  const response = await api.get(
    `/personas/${encodeURIComponent(nombre)}`
  );

  return response.data.data;
}

export async function getPersonasByPais(pais) {
  const response = await api.get(
    `/personas/pais/${encodeURIComponent(pais)}`
  );

  return response.data.data;
}

export async function getPersonasByCategoria(categoria) {
  const response = await api.get(
    `/personas/categoria/${encodeURIComponent(categoria)}`
  );

  return response.data.data;
}

export async function createPersona(data) {
  const response = await api.post('/personas', data);
  return response.data.data;
}

export async function updatePersona(nombre, data) {
  const response = await api.put(
    `/personas/${encodeURIComponent(nombre)}`,
    data
  );

  return response.data.data;
}

export async function deletePersona(nombre) {
  const response = await api.delete(
    `/personas/${encodeURIComponent(nombre)}`
  );

  return response.data;
}