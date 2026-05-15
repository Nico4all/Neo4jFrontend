import { useEffect, useMemo, useState } from 'react';

import {
  getSitios,
  createSitio,
  updateSitio,
  deleteSitio
} from '../api/sitioApi';

import { getPaises } from '../api/paisApi';
import { getCiudades } from '../api/ciudadApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';

const initialForm = {
  nombre: '',
  tipo: '',
  pais: '',
  ciudad: ''
};

const tipoOptions = [
  { value: 'Museo', label: 'Museo' },
  { value: 'Restaurante', label: 'Restaurante' },
  { value: 'Hotel', label: 'Hotel' },
  { value: 'Parque', label: 'Parque' },
  { value: 'Iglesia', label: 'Iglesia' },
  { value: 'Monumento', label: 'Monumento' },
  { value: 'Sitio turístico', label: 'Sitio turístico' },
  { value: 'Centro comercial', label: 'Centro comercial' }
];

function Sitios() {
  const [sitios, setSitios] = useState([]);
  const [paises, setPaises] = useState([]);
  const [ciudades, setCiudades] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingSitio, setEditingSitio] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingSitio);

  const paisOptions = useMemo(() => {
    return paises.map((pais) => ({
      value: pais.nombre,
      label: pais.nombre
    }));
  }, [paises]);

  const ciudadOptions = useMemo(() => {
    return ciudades
      .filter((ciudad) => {
        if (!form.pais) return true;
        return ciudad.pais?.nombre === form.pais;
      })
      .map((ciudad) => ({
        value: ciudad.nombre,
        label: `${ciudad.nombre} - ${ciudad.pais?.nombre || 'Sin país'}`
      }));
  }, [ciudades, form.pais]);

  async function loadInitialData() {
    try {
      setLoading(true);

      const [sitiosData, paisesData, ciudadesData] = await Promise.all([
        getSitios(),
        getPaises(),
        getCiudades()
      ]);

      setSitios(sitiosData);
      setPaises(paisesData);
      setCiudades(ciudadesData);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando sitios'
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
          ciudad: ''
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
    setEditingSitio(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(sitio) {
    const paisNombre = sitio.pais?.nombre || '';
    const ciudadNombre = sitio.ciudad?.nombre || '';

    setEditingSitio({
      nombre: sitio.nombre,
      pais: paisNombre
    });

    setForm({
      nombre: sitio.nombre || '',
      tipo: sitio.tipo || '',
      pais: paisNombre,
      ciudad: ciudadNombre
    });

    setMessage({
      type: 'info',
      text: `Editando el sitio ${sitio.nombre}`
    });
  }

  function validateForm() {
    if (!form.nombre.trim()) return 'El nombre del sitio es obligatorio';
    if (!form.tipo.trim()) return 'El tipo del sitio es obligatorio';
    if (!form.pais.trim()) return 'El país es obligatorio';
    if (!form.ciudad.trim()) return 'La ciudad es obligatoria';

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
          nuevoNombre: form.nombre.trim(),
          tipo: form.tipo.trim(),
          ciudad: form.ciudad.trim(),
          paisDestino: form.pais.trim()
        });

        await updateSitio(
          editingSitio.pais,
          editingSitio.nombre,
          payload
        );

        setMessage({
          type: 'success',
          text: 'Sitio actualizado correctamente'
        });
      } else {
        const payload = cleanPayload({
          nombre: form.nombre.trim(),
          tipo: form.tipo.trim(),
          ciudad: form.ciudad.trim(),
          pais: form.pais.trim()
        });

        await createSitio(payload);

        setMessage({
          type: 'success',
          text: 'Sitio creado correctamente'
        });
      }

      resetForm();
      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'Error guardando sitio. Verifica que existan la ciudad y el país.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(sitio) {
    const paisNombre = sitio.pais?.nombre;

    if (!paisNombre) {
      setMessage({
        type: 'error',
        text: 'No se pudo identificar el país del sitio'
      });

      return;
    }

    try {
      setSaving(true);

      await deleteSitio(paisNombre, sitio.nombre);

      setMessage({
        type: 'success',
        text: 'Sitio eliminado correctamente'
      });

      if (
        editingSitio?.nombre === sitio.nombre &&
        editingSitio?.pais === paisNombre
      ) {
        resetForm();
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'No se pudo eliminar el sitio. Verifica si tiene platos, visitas o consumos relacionados.'
      });
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      header: 'Sitio',
      accessor: 'nombre'
    },
    {
      header: 'Tipo',
      accessor: 'tipo'
    },
    {
      header: 'Ciudad',
      accessor: 'ciudad.nombre'
    },
    {
      header: 'País',
      accessor: 'pais.nombre'
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Sitios</h1>
          <p>
            Administración de sitios turísticos, comerciales o culturales por
            ciudad y país.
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
        <h2>{isEditing ? 'Editar sitio' : 'Crear sitio'}</h2>

        <div className="form-grid">
          <FormInput
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ejemplo: Museo del Oro"
            required
          />

          <FormInput
            label="Tipo"
            name="tipo"
            value={form.tipo}
            onChange={handleChange}
            options={tipoOptions}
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
            label="Ciudad"
            name="ciudad"
            value={form.ciudad}
            onChange={handleChange}
            options={ciudadOptions}
            required
          />
        </div>

        {isEditing && (
          <div className="message-box warning" style={{ marginTop: '16px' }}>
            Si cambias el país o la ciudad, el sitio será reubicado. El backend
            validará que la ciudad exista dentro del país seleccionado.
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
                ? 'Actualizar sitio'
                : 'Crear sitio'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={sitios}
        actions={(sitio) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(sitio)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar el sitio ${sitio.nombre}?`}
              onConfirm={() => handleDelete(sitio)}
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

export default Sitios;