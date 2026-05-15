import api from './axiosConfig';

export async function getConsumos() {
  const response = await api.get('/consumos');
  return response.data.data;
}

export async function getConsumoById(idConsumo) {
  const response = await api.get(
    `/consumos/${encodeURIComponent(idConsumo)}`
  );

  return response.data.data;
}

export async function getConsumosByUsuario(idUsuario) {
  const response = await api.get(
    `/consumos/usuario/${encodeURIComponent(idUsuario)}`
  );

  return response.data.data;
}

export async function getConsumosByPlato(pais, plato) {
  const response = await api.get(
    `/consumos/plato/${encodeURIComponent(pais)}/${encodeURIComponent(plato)}`
  );

  return response.data.data;
}

export async function getConsumosBySitio(pais, sitio) {
  const response = await api.get(
    `/consumos/sitio/${encodeURIComponent(pais)}/${encodeURIComponent(sitio)}`
  );

  return response.data.data;
}

export async function createConsumo(data) {
  const response = await api.post('/consumos', data);
  return response.data.data;
}

export async function updateConsumo(idConsumo, data) {
  const response = await api.put(
    `/consumos/${encodeURIComponent(idConsumo)}`,
    data
  );

  return response.data.data;
}

export async function deleteConsumo(idConsumo) {
  const response = await api.delete(
    `/consumos/${encodeURIComponent(idConsumo)}`
  );

  return response.data;
}