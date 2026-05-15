import { useEffect, useState } from 'react';

import {
  getPaises,
  createPais,
  updatePais,
  deletePais
} from '../api/paisApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';

const initialForm = {
  nombre: '',
  continente: ''
};

function Paises() {
  const [paises, setPaises] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingPais, setEditingPais] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingPais);

  async function loadPaises() {
    try {
      setLoading(true);
      const data = await getPaises();
      setPaises(data);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando países'
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPaises();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingPais(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(pais) {
    setEditingPais(pais.nombre);

    setForm({
      nombre: pais.nombre || '',
      continente: pais.continente || ''
    });

    setMessage({
      type: 'info',
      text: `Editando el país ${pais.nombre}`
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.nombre.trim() || !form.continente.trim()) {
      setMessage({
        type: 'error',
        text: 'Nombre y continente son obligatorios'
      });

      return;
    }

    try {
      setSaving(true);

      if (isEditing) {
        const payload = cleanPayload({
          nuevoNombre: form.nombre.trim(),
          continente: form.continente.trim()
        });

        await updatePais(editingPais, payload);

        setMessage({
          type: 'success',
          text: 'País actualizado correctamente'
        });
      } else {
        await createPais({
          nombre: form.nombre.trim(),
          continente: form.continente.trim()
        });

        setMessage({
          type: 'success',
          text: 'País creado correctamente'
        });
      }

      resetForm();
      await loadPaises();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error guardando país'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(nombre) {
    try {
      setSaving(true);

      await deletePais(nombre);

      setMessage({
        type: 'success',
        text: 'País eliminado correctamente'
      });

      if (editingPais === nombre) {
        resetForm();
      }

      await loadPaises();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'No se pudo eliminar el país. Verifica si tiene ciudades relacionadas.'
      });
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      header: 'Nombre',
      accessor: 'nombre'
    },
    {
      header: 'Continente',
      accessor: 'continente'
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Países</h1>
          <p>
            Administración de países registrados en la base de datos Neo4j.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={loadPaises}
          disabled={loading}
        >
          {loading ? 'Cargando...' : 'Recargar'}
        </button>
      </div>

      <MessageBox type={message.type} message={message.text} />

      <form className="form-card" onSubmit={handleSubmit}>
        <h2>{isEditing ? 'Editar país' : 'Crear país'}</h2>

        <div className="form-grid">
          <FormInput
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ejemplo: Colombia"
            required
          />

          <FormInput
            label="Continente"
            name="continente"
            value={form.continente}
            onChange={handleChange}
            placeholder="Ejemplo: América"
            required
          />
        </div>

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
                ? 'Actualizar país'
                : 'Crear país'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={paises}
        actions={(pais) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(pais)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar el país ${pais.nombre}?`}
              onConfirm={() => handleDelete(pais.nombre)}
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

export default Paises;