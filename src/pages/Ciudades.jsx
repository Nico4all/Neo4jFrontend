import { useEffect, useMemo, useState } from 'react';

import { getPaises } from '../api/paisApi';

import {
  getCiudades,
  createCiudad,
  updateCiudad,
  deleteCiudad
} from '../api/ciudadApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';

const initialForm = {
  nombre: '',
  pais: '',
  departamento: '',
  estado: ''
};

function Ciudades() {
  const [ciudades, setCiudades] = useState([]);
  const [paises, setPaises] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingCiudad, setEditingCiudad] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingCiudad);

  const paisOptions = useMemo(() => {
    return paises.map((pais) => ({
      value: pais.nombre,
      label: pais.nombre
    }));
  }, [paises]);

  async function loadInitialData() {
    try {
      setLoading(true);

      const [ciudadesData, paisesData] = await Promise.all([
        getCiudades(),
        getPaises()
      ]);

      setCiudades(ciudadesData);
      setPaises(paisesData);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando ciudades'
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

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingCiudad(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(ciudad) {
    const paisNombre = ciudad.pais?.nombre || '';

    setEditingCiudad({
      nombre: ciudad.nombre,
      pais: paisNombre
    });

    setForm({
      nombre: ciudad.nombre || '',
      pais: paisNombre,
      departamento: ciudad.departamento || '',
      estado: ciudad.estado || ''
    });

    setMessage({
      type: 'info',
      text: `Editando la ciudad ${ciudad.nombre}`
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.nombre.trim() || !form.pais.trim()) {
      setMessage({
        type: 'error',
        text: 'Nombre y país son obligatorios'
      });

      return;
    }

    try {
      setSaving(true);

      if (isEditing) {
        const payload = cleanPayload({
          nuevoNombre: form.nombre.trim(),
          departamento: form.departamento.trim(),
          estado: form.estado.trim()
        });

        await updateCiudad(
          editingCiudad.pais,
          editingCiudad.nombre,
          payload
        );

        setMessage({
          type: 'success',
          text: 'Ciudad actualizada correctamente'
        });
      } else {
        const payload = cleanPayload({
          nombre: form.nombre.trim(),
          pais: form.pais.trim(),
          departamento: form.departamento.trim(),
          estado: form.estado.trim()
        });

        await createCiudad(payload);

        setMessage({
          type: 'success',
          text: 'Ciudad creada correctamente'
        });
      }

      resetForm();
      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error guardando ciudad'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(ciudad) {
    const paisNombre = ciudad.pais?.nombre;

    if (!paisNombre) {
      setMessage({
        type: 'error',
        text: 'No se pudo identificar el país de la ciudad'
      });

      return;
    }

    try {
      setSaving(true);

      await deleteCiudad(paisNombre, ciudad.nombre);

      setMessage({
        type: 'success',
        text: 'Ciudad eliminada correctamente'
      });

      if (
        editingCiudad?.nombre === ciudad.nombre &&
        editingCiudad?.pais === paisNombre
      ) {
        resetForm();
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'No se pudo eliminar la ciudad. Verifica si tiene sitios o personas relacionadas.'
      });
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      header: 'Ciudad',
      accessor: 'nombre'
    },
    {
      header: 'País',
      accessor: 'pais.nombre'
    },
    {
      header: 'Departamento',
      accessor: 'departamento'
    },
    {
      header: 'Estado',
      accessor: 'estado'
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Ciudades</h1>
          <p>
            Administración de ciudades asociadas a Colombia y México.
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
        <h2>{isEditing ? 'Editar ciudad' : 'Crear ciudad'}</h2>

        <div className="form-grid">
          <FormInput
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ejemplo: Bogotá"
            required
          />

          <FormInput
            label="País"
            name="pais"
            value={form.pais}
            onChange={handleChange}
            options={paisOptions}
            required
            disabled={isEditing}
          />

          <FormInput
            label="Departamento"
            name="departamento"
            value={form.departamento}
            onChange={handleChange}
            placeholder="Ejemplo: Cundinamarca"
          />

          <FormInput
            label="Estado"
            name="estado"
            value={form.estado}
            onChange={handleChange}
            placeholder="Ejemplo: Jalisco"
          />
        </div>

        {isEditing && (
          <div className="message-box warning" style={{ marginTop: '16px' }}>
            El país no se puede modificar desde este formulario. Para cambiar
            una ciudad de país, se debe ajustar la lógica del backend.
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
                ? 'Actualizar ciudad'
                : 'Crear ciudad'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={ciudades}
        actions={(ciudad) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(ciudad)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar la ciudad ${ciudad.nombre}?`}
              onConfirm={() => handleDelete(ciudad)}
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

export default Ciudades;