import { useEffect, useMemo, useState } from 'react';

import {
  getPersonas,
  createPersona,
  updatePersona,
  deletePersona
} from '../api/personaApi';

import { getPaises } from '../api/paisApi';
import { getCiudades } from '../api/ciudadApi';
import { getCategorias } from '../api/categoriaApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';

const initialForm = {
  nombre: '',
  genero: '',
  categoria: '',
  paisNacimiento: '',
  ciudadNacimiento: '',
  paisFama: '',
  descripcion: ''
};

const generoOptions = [
  { value: 'Masculino', label: 'Masculino' },
  { value: 'Femenino', label: 'Femenino' }
];

function Personas() {
  const [personas, setPersonas] = useState([]);
  const [paises, setPaises] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingPersona, setEditingPersona] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingPersona);

  const paisOptions = useMemo(() => {
    return paises.map((pais) => ({
      value: pais.nombre,
      label: pais.nombre
    }));
  }, [paises]);

  const categoriaOptions = useMemo(() => {
    return categorias.map((categoria) => ({
      value: categoria.nombre,
      label: categoria.nombre
    }));
  }, [categorias]);

  const ciudadOptions = useMemo(() => {
    return ciudades
      .filter((ciudad) => {
        if (!form.paisNacimiento) return true;
        return ciudad.pais?.nombre === form.paisNacimiento;
      })
      .map((ciudad) => ({
        value: ciudad.nombre,
        label: `${ciudad.nombre} - ${ciudad.pais?.nombre || 'Sin país'}`
      }));
  }, [ciudades, form.paisNacimiento]);

  async function loadInitialData() {
    try {
      setLoading(true);

      const [
        personasData,
        paisesData,
        ciudadesData,
        categoriasData
      ] = await Promise.all([
        getPersonas(),
        getPaises(),
        getCiudades(),
        getCategorias()
      ]);

      setPersonas(personasData);
      setPaises(paisesData);
      setCiudades(ciudadesData);
      setCategorias(categoriasData);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando personas famosas'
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
      if (name === 'paisNacimiento') {
        return {
          ...currentForm,
          paisNacimiento: value,
          ciudadNacimiento: ''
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
    setEditingPersona(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(persona) {
    const paisNacimiento = persona.pais_origen?.nombre || '';
    const ciudadNacimiento = persona.ciudad_nacimiento?.nombre || '';
    const categoria = persona.categoria?.nombre || '';
    const paisFama = persona.famoso_en?.nombre || '';

    setEditingPersona(persona.nombre);

    setForm({
      nombre: persona.nombre || '',
      genero: persona.genero || '',
      categoria,
      paisNacimiento,
      ciudadNacimiento,
      paisFama,
      descripcion: persona.descripcion || ''
    });

    setMessage({
      type: 'info',
      text: `Editando a ${persona.nombre}`
    });
  }

  function validateForm() {
    if (!form.nombre.trim()) return 'El nombre es obligatorio';
    if (!form.genero.trim()) return 'El género es obligatorio';
    if (!form.categoria.trim()) return 'La categoría es obligatoria';
    if (!form.paisNacimiento.trim()) return 'El país de nacimiento es obligatorio';
    if (!form.ciudadNacimiento.trim()) return 'La ciudad de nacimiento es obligatoria';
    if (!form.paisFama.trim()) return 'El país donde es famoso es obligatorio';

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
          genero: form.genero.trim(),
          categoria: form.categoria.trim(),
          ciudadNacimiento: form.ciudadNacimiento.trim(),
          paisNacimiento: form.paisNacimiento.trim(),
          paisFama: form.paisFama.trim(),
          descripcion: form.descripcion.trim()
        });

        await updatePersona(editingPersona, payload);

        setMessage({
          type: 'success',
          text: 'Persona famosa actualizada correctamente'
        });
      } else {
        const payload = cleanPayload({
          nombre: form.nombre.trim(),
          genero: form.genero.trim(),
          categoria: form.categoria.trim(),
          ciudadNacimiento: form.ciudadNacimiento.trim(),
          paisNacimiento: form.paisNacimiento.trim(),
          paisFama: form.paisFama.trim(),
          descripcion: form.descripcion.trim()
        });

        await createPersona(payload);

        setMessage({
          type: 'success',
          text: 'Persona famosa creada correctamente'
        });
      }

      resetForm();
      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'Error guardando persona famosa. Verifica ciudad, país y categoría.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(persona) {
    try {
      setSaving(true);

      await deletePersona(persona.nombre);

      setMessage({
        type: 'success',
        text: 'Persona famosa eliminada correctamente'
      });

      if (editingPersona === persona.nombre) {
        resetForm();
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'No se pudo eliminar la persona famosa'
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
      header: 'Género',
      accessor: 'genero'
    },
    {
      header: 'Categoría',
      accessor: 'categoria.nombre'
    },
    {
      header: 'Ciudad nacimiento',
      accessor: 'ciudad_nacimiento.nombre'
    },
    {
      header: 'País origen',
      accessor: 'pais_origen.nombre'
    },
    {
      header: 'Famoso en',
      accessor: 'famoso_en.nombre'
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Personas famosas</h1>
          <p>
            Administración de personas famosas, su ciudad de nacimiento,
            categoría y país donde son reconocidas.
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
        <h2>{isEditing ? 'Editar persona famosa' : 'Crear persona famosa'}</h2>

        <div className="form-grid">
          <FormInput
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ejemplo: James Rodríguez"
            required
          />

          <FormInput
            label="Género"
            name="genero"
            value={form.genero}
            onChange={handleChange}
            options={generoOptions}
            required
          />

          <FormInput
            label="Categoría"
            name="categoria"
            value={form.categoria}
            onChange={handleChange}
            options={categoriaOptions}
            required
          />

          <FormInput
            label="País de nacimiento"
            name="paisNacimiento"
            value={form.paisNacimiento}
            onChange={handleChange}
            options={paisOptions}
            required
          />

          <FormInput
            label="Ciudad de nacimiento"
            name="ciudadNacimiento"
            value={form.ciudadNacimiento}
            onChange={handleChange}
            options={ciudadOptions}
            required
          />

          <FormInput
            label="País donde es famoso"
            name="paisFama"
            value={form.paisFama}
            onChange={handleChange}
            options={paisOptions}
            required
          />

          <FormInput
            label="Descripción"
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Descripción breve de la persona famosa"
            textarea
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
                ? 'Actualizar persona'
                : 'Crear persona'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={personas}
        actions={(persona) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(persona)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar a ${persona.nombre}?`}
              onConfirm={() => handleDelete(persona)}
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

export default Personas;