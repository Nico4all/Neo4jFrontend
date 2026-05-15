import api from './axiosConfig';

export async function getUsuarios() {
  const response = await api.get('/usuarios');
  return response.data.data;
}

export async function getUsuariosByPaisOrigen(paisOrigen) {
  const response = await api.get(
    `/usuarios/pais/${encodeURIComponent(paisOrigen)}`
  );

  return response.data.data;
}

export async function getUsuarioById(idUsuario) {
  const response = await api.get(
    `/usuarios/${encodeURIComponent(idUsuario)}`
  );

  return response.data.data;
}

export async function createUsuario(data) {
  const response = await api.post('/usuarios', data);
  return response.data.data;
}

export async function updateUsuario(idUsuario, data) {
  const response = await api.put(
    `/usuarios/${encodeURIComponent(idUsuario)}`,
    data
  );

  return response.data.data;
}

export async function deleteUsuario(idUsuario) {
  const response = await api.delete(
    `/usuarios/${encodeURIComponent(idUsuario)}`
  );

  return response.data;
}