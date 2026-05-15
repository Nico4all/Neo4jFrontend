import { useEffect, useMemo, useState } from 'react';

import {
  getConsumos,
  createConsumo,
  updateConsumo,
  deleteConsumo
} from '../api/consumoApi';

import { getUsuarios } from '../api/usuarioApi';
import { getPlatos } from '../api/platoApi';
import { getSitios } from '../api/sitioApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';
import { formatDate } from '../utils/formatDate';

const initialForm = {
  id_consumo: '',
  id_usuario: '',
  pais: '',
  plato: '',
  sitio: '',
  fecha: '',
  valor_pagado: '',
  moneda: ''
};

const monedaOptions = [
  { value: 'COP', label: 'COP - Peso colombiano' },
  { value: 'MXN', label: 'MXN - Peso mexicano' },
  { value: 'USD', label: 'USD - Dólar estadounidense' }
];

function formatMoney(value, moneda) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }

  return `${Number(value).toLocaleString('es-CO')} ${moneda || ''}`;
}

function Consumos() {
  const [consumos, setConsumos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [platos, setPlatos] = useState([]);
  const [sitios, setSitios] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingConsumo, setEditingConsumo] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingConsumo);

  const usuarioOptions = useMemo(() => {
    return usuarios.map((usuario) => ({
      value: usuario.id_usuario,
      label: `${usuario.id_usuario} - ${usuario.nombre}`
    }));
  }, [usuarios]);

  const paisOptions = useMemo(() => {
    const paisesUnicos = new Set();

    platos.forEach((plato) => {
      const paisNombre = plato.pais?.nombre;

      if (paisNombre) {
        paisesUnicos.add(paisNombre);
      }
    });

    return Array.from(paisesUnicos)
      .sort()
      .map((pais) => ({
        value: pais,
        label: pais
      }));
  }, [platos]);

  const platoOptions = useMemo(() => {
    return platos
      .filter((plato) => {
        if (!form.pais) return true;
        return plato.pais?.nombre === form.pais;
      })
      .map((plato) => ({
        value: plato.nombre,
        label: plato.nombre
      }));
  }, [platos, form.pais]);

  const sitioOptions = useMemo(() => {
    const platoSeleccionado = platos.find(
      (plato) =>
        plato.nombre === form.plato &&
        plato.pais?.nombre === form.pais
    );

    if (platoSeleccionado?.ofertas?.length > 0) {
      return platoSeleccionado.ofertas
        .filter((oferta) => oferta?.sitio?.nombre)
        .map((oferta) => ({
          value: oferta.sitio.nombre,
          label: `${oferta.sitio.nombre} - ${oferta.precio ?? '-'} ${oferta.moneda || ''}`
        }));
    }

    return sitios
      .filter((sitio) => {
        if (!form.pais) return true;
        return sitio.pais?.nombre === form.pais;
      })
      .map((sitio) => ({
        value: sitio.nombre,
        label: `${sitio.nombre} - ${sitio.ciudad?.nombre || 'Sin ciudad'}`
      }));
  }, [sitios, platos, form.pais, form.plato]);

  async function loadInitialData() {
    try {
      setLoading(true);

      const [consumosData, usuariosData, platosData, sitiosData] =
        await Promise.all([
          getConsumos(),
          getUsuarios(),
          getPlatos(),
          getSitios()
        ]);

      setConsumos(consumosData);
      setUsuarios(usuariosData);
      setPlatos(platosData);
      setSitios(sitiosData);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando consumos'
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => {
      if (name === 'pais') {
        return {
          ...currentForm,
          pais: value,
          plato: '',
          sitio: ''
        };
      }

      if (name === 'plato') {
        return {
          ...currentForm,
          plato: value,
          sitio: ''
        };
      }

      return {
        ...currentForm,
        [name]: value
      };
    });
  }

  function resetForm() {
    setForm(initialForm);
    setEditingConsumo(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(consumo) {
    const usuarioId = consumo.usuario?.id_usuario || '';
    const paisNombre = consumo.pais?.nombre || consumo.sitio?.pais || '';
    const platoNombre = consumo.plato?.nombre || '';
    const sitioNombre = consumo.sitio?.nombre || '';

    setEditingConsumo(consumo.id_consumo);

    setForm({
      id_consumo: consumo.id_consumo || '',
      id_usuario: usuarioId,
      pais: paisNombre,
      plato: platoNombre,
      sitio: sitioNombre,
      fecha: consumo.fecha || '',
      valor_pagado: consumo.valor_pagado ?? '',
      moneda: consumo.moneda || ''
    });

    setMessage({
      type: 'info',
      text: `Editando el consumo ${consumo.id_consumo}`
    });
  }

  function validateForm() {
    if (!form.id_consumo.trim()) return 'El ID del consumo es obligatorio';
    if (!form.id_usuario.trim()) return 'El usuario es obligatorio';
    if (!form.pais.trim()) return 'El país es obligatorio';
    if (!form.plato.trim()) return 'El plato es obligatorio';
    if (!form.sitio.trim()) return 'El sitio es obligatorio';
    if (!form.fecha.trim()) return 'La fecha es obligatoria';
    if (form.valor_pagado === '') return 'El valor pagado es obligatorio';
    if (!form.moneda.trim()) return 'La moneda es obligatoria';

    if (Number(form.valor_pagado) < 0) {
      return 'El valor pagado no puede ser negativo';
    }

    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setMessage({
        type: 'error',
        text: validationError
      });

      return;
    }

    try {
      setSaving(true);

      if (isEditing) {
        const payload = cleanPayload({
          id_usuario: form.id_usuario.trim(),
          plato: form.plato.trim(),
          pais: form.pais.trim(),
          sitio: form.sitio.trim(),
          fecha: form.fecha,
          valor_pagado: Number(form.valor_pagado),
          moneda: form.moneda.trim()
        });

        await updateConsumo(editingConsumo, payload);

        resetForm();

        setMessage({
          type: 'success',
          text: 'Consumo actualizado correctamente'
        });
      } else {
        const payload = cleanPayload({
          id_consumo: form.id_consumo.trim(),
          id_usuario: form.id_usuario.trim(),
          plato: form.plato.trim(),
          pais: form.pais.trim(),
          sitio: form.sitio.trim(),
          fecha: form.fecha,
          valor_pagado: Number(form.valor_pagado),
          moneda: form.moneda.trim()
        });

        await createConsumo(payload);

        resetForm();

        setMessage({
          type: 'success',
          text: 'Consumo creado correctamente'
        });
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'Error guardando consumo. Verifica que el sitio seleccionado ofrezca ese plato.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(consumo) {
    try {
      setSaving(true);

      await deleteConsumo(consumo.id_consumo);

      setMessage({
        type: 'success',
        text: 'Consumo eliminado correctamente'
      });

      if (editingConsumo === consumo.id_consumo) {
        resetForm();
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'No se pudo eliminar el consumo'
      });
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      header: 'ID Consumo',
      accessor: 'id_consumo'
    },
    {
      header: 'Usuario',
      render: (consumo) => {
        const usuario = consumo.usuario;

        if (!usuario) return '-';

        return `${usuario.id_usuario} - ${usuario.nombre}`;
      }
    },
    {
      header: 'Plato',
      accessor: 'plato.nombre'
    },
    {
      header: 'Sitio',
      accessor: 'sitio.nombre'
    },
    {
      header: 'País',
      accessor: 'pais.nombre'
    },
    {
      header: 'Fecha',
      render: (consumo) => formatDate(consumo.fecha)
    },
    {
      header: 'Valor pagado',
      render: (consumo) =>
        formatMoney(consumo.valor_pagado, consumo.moneda)
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Consumos</h1>
          <p>
            Administración de platos consumidos por usuarios, lugar, fecha y
            valor pagado.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={loadInitialData}
          disabled={loading}
        >
          {loading ? 'Cargando...' : 'Recargar'}
        </button>
      </div>

      <MessageBox type={message.type} message={message.text} />

      <form className="form-card" onSubmit={handleSubmit}>
        <h2>{isEditing ? 'Editar consumo' : 'Crear consumo'}</h2>

        <div className="form-grid">
          <FormInput
            label="ID Consumo"
            name="id_consumo"
            value={form.id_consumo}
            onChange={handleChange}
            placeholder="Ejemplo: C011"
            required
            disabled={isEditing}
          />

          <FormInput
            label="Usuario"
            name="id_usuario"
            value={form.id_usuario}
            onChange={handleChange}
            options={usuarioOptions}
            required
          />

          <FormInput
            label="País"
            name="pais"
            value={form.pais}
            onChange={handleChange}
            options={paisOptions}
            required
          />

          <FormInput
            label="Plato"
            name="plato"
            value={form.plato}
            onChange={handleChange}
            options={platoOptions}
            required
          />

          <FormInput
            label="Sitio"
            name="sitio"
            value={form.sitio}
            onChange={handleChange}
            options={sitioOptions}
            required
          />

          <FormInput
            label="Fecha"
            name="fecha"
            type="date"
            value={form.fecha}
            onChange={handleChange}
            required
          />

          <FormInput
            label="Valor pagado"
            name="valor_pagado"
            type="number"
            value={form.valor_pagado}
            onChange={handleChange}
            placeholder="Ejemplo: 35000"
            required
          />

          <FormInput
            label="Moneda"
            name="moneda"
            value={form.moneda}
            onChange={handleChange}
            options={monedaOptions}
            required
          />
        </div>

        {form.plato && (
          <div className="message-box info" style={{ marginTop: '16px' }}>
            Los sitios mostrados se filtran según las ofertas disponibles del
            plato seleccionado.
          </div>
        )}

        {isEditing && (
          <div className="message-box warning" style={{ marginTop: '16px' }}>
            El ID del consumo no se modifica desde este formulario porque se usa
            como identificador principal del nodo.
          </div>
        )}

        <div className="form-actions">
          {isEditing && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetForm}
              disabled={saving}
            >
              Cancelar
            </button>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving
              ? 'Guardando...'
              : isEditing
                ? 'Actualizar consumo'
                : 'Crear consumo'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={consumos}
        actions={(consumo) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(consumo)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar el consumo ${consumo.id_consumo}?`}
              onConfirm={() => handleDelete(consumo)}
              disabled={saving}
            >
              Eliminar
            </ConfirmButton>
          </>
        )}
      />
    </section>
  );
}

export default Consumos;