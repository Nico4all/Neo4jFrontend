import { useEffect, useMemo, useState } from 'react';

import {
  getVisitas,
  createVisita,
  updateVisita,
  deleteVisita
} from '../api/visitaApi';

import { getUsuarios } from '../api/usuarioApi';
import { getSitios } from '../api/sitioApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';
import { formatDateTime } from '../utils/formatDate';

const initialForm = {
  id_visita: '',
  id_usuario: '',
  pais: '',
  sitio: '',
  fecha_hora: ''
};

function toDateTimeInputValue(value) {
  if (!value) return '';

  const stringValue = String(value);

  if (stringValue.includes('T')) {
    return stringValue.slice(0, 16);
  }

  const date = new Date(stringValue);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function toBackendDateTime(value) {
  if (!value) return '';

  if (value.length === 16) {
    return `${value}:00`;
  }

  return value;
}

function Visitas() {
  const [visitas, setVisitas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [sitios, setSitios] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingVisita, setEditingVisita] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingVisita);

  const usuarioOptions = useMemo(() => {
    return usuarios.map((usuario) => ({
      value: usuario.id_usuario,
      label: `${usuario.id_usuario} - ${usuario.nombre}`
    }));
  }, [usuarios]);

  const paisOptions = useMemo(() => {
    const paisesUnicos = new Set();

    sitios.forEach((sitio) => {
      const paisNombre = sitio.pais?.nombre;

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
  }, [sitios]);

  const sitioOptions = useMemo(() => {
    return sitios
      .filter((sitio) => {
        if (!form.pais) return true;
        return sitio.pais?.nombre === form.pais;
      })
      .map((sitio) => ({
        value: sitio.nombre,
        label: `${sitio.nombre} - ${sitio.ciudad?.nombre || 'Sin ciudad'}`
      }));
  }, [sitios, form.pais]);

  async function loadInitialData() {
    try {
      setLoading(true);

      const [visitasData, usuariosData, sitiosData] = await Promise.all([
        getVisitas(),
        getUsuarios(),
        getSitios()
      ]);

      setVisitas(visitasData);
      setUsuarios(usuariosData);
      setSitios(sitiosData);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando visitas'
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
    setEditingVisita(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(visita) {
    const usuarioId = visita.usuario?.id_usuario || '';
    const paisNombre = visita.pais?.nombre || visita.sitio?.pais || '';
    const sitioNombre = visita.sitio?.nombre || '';

    setEditingVisita(visita.id_visita);

    setForm({
      id_visita: visita.id_visita || '',
      id_usuario: usuarioId,
      pais: paisNombre,
      sitio: sitioNombre,
      fecha_hora: toDateTimeInputValue(visita.fecha_hora)
    });

    setMessage({
      type: 'info',
      text: `Editando la visita ${visita.id_visita}`
    });
  }

  function validateForm() {
    if (!form.id_visita.trim()) return 'El ID de la visita es obligatorio';
    if (!form.id_usuario.trim()) return 'El usuario es obligatorio';
    if (!form.pais.trim()) return 'El país del sitio es obligatorio';
    if (!form.sitio.trim()) return 'El sitio es obligatorio';
    if (!form.fecha_hora.trim()) return 'La fecha y hora son obligatorias';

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
          sitio: form.sitio.trim(),
          pais: form.pais.trim(),
          fecha_hora: toBackendDateTime(form.fecha_hora)
        });

        await updateVisita(editingVisita, payload);

        resetForm();

        setMessage({
          type: 'success',
          text: 'Visita actualizada correctamente'
        });
      } else {
        const payload = cleanPayload({
          id_visita: form.id_visita.trim(),
          id_usuario: form.id_usuario.trim(),
          sitio: form.sitio.trim(),
          pais: form.pais.trim(),
          fecha_hora: toBackendDateTime(form.fecha_hora)
        });

        await createVisita(payload);

        resetForm();

        setMessage({
          type: 'success',
          text: 'Visita creada correctamente'
        });
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'Error guardando visita. Verifica que existan el usuario y el sitio.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(visita) {
    try {
      setSaving(true);

      await deleteVisita(visita.id_visita);

      setMessage({
        type: 'success',
        text: 'Visita eliminada correctamente'
      });

      if (editingVisita === visita.id_visita) {
        resetForm();
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'No se pudo eliminar la visita'
      });
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      header: 'ID Visita',
      accessor: 'id_visita'
    },
    {
      header: 'Usuario',
      render: (visita) => {
        const usuario = visita.usuario;

        if (!usuario) return '-';

        return `${usuario.id_usuario} - ${usuario.nombre}`;
      }
    },
    {
      header: 'Sitio',
      accessor: 'sitio.nombre'
    },
    {
      header: 'Ciudad',
      accessor: 'ciudad.nombre'
    },
    {
      header: 'País',
      accessor: 'pais.nombre'
    },
    {
      header: 'Fecha y hora',
      render: (visita) => formatDateTime(visita.fecha_hora)
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Visitas</h1>
          <p>
            Administración de visitas realizadas por usuarios a sitios turísticos
            o comerciales.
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
        <h2>{isEditing ? 'Editar visita' : 'Crear visita'}</h2>

        <div className="form-grid">
          <FormInput
            label="ID Visita"
            name="id_visita"
            value={form.id_visita}
            onChange={handleChange}
            placeholder="Ejemplo: V011"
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
            label="País del sitio"
            name="pais"
            value={form.pais}
            onChange={handleChange}
            options={paisOptions}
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
            label="Fecha y hora"
            name="fecha_hora"
            type="datetime-local"
            value={form.fecha_hora}
            onChange={handleChange}
            required
          />
        </div>

        {isEditing && (
          <div className="message-box warning" style={{ marginTop: '16px' }}>
            El ID de la visita no se modifica desde este formulario porque se
            usa como identificador principal del nodo.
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
                ? 'Actualizar visita'
                : 'Crear visita'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={visitas}
        actions={(visita) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(visita)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar la visita ${visita.id_visita}?`}
              onConfirm={() => handleDelete(visita)}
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

export default Visitas;