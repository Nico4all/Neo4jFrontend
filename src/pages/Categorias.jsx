import { useEffect, useState } from 'react';

import {
  getCategorias,
  createCategoria,
  updateCategoria,
  deleteCategoria
} from '../api/categoriaApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';

const initialForm = {
  nombre: '',
  descripcion: ''
};

function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingCategoria, setEditingCategoria] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingCategoria);

  async function loadCategorias() {
    try {
      setLoading(true);

      const data = await getCategorias();
      setCategorias(data);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando categorías'
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategorias();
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
    setEditingCategoria(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(categoria) {
    setEditingCategoria(categoria.nombre);

    setForm({
      nombre: categoria.nombre || '',
      descripcion: categoria.descripcion || ''
    });

    setMessage({
      type: 'info',
      text: `Editando la categoría ${categoria.nombre}`
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.nombre.trim()) {
      setMessage({
        type: 'error',
        text: 'El nombre de la categoría es obligatorio'
      });

      return;
    }

    try {
      setSaving(true);

      if (isEditing) {
        const payload = cleanPayload({
          nuevoNombre: form.nombre.trim(),
          descripcion: form.descripcion.trim()
        });

        await updateCategoria(editingCategoria, payload);

        setMessage({
          type: 'success',
          text: 'Categoría actualizada correctamente'
        });
      } else {
        const payload = cleanPayload({
          nombre: form.nombre.trim(),
          descripcion: form.descripcion.trim()
        });

        await createCategoria(payload);

        setMessage({
          type: 'success',
          text: 'Categoría creada correctamente'
        });
      }

      resetForm();
      await loadCategorias();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error guardando categoría'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(categoria) {
    try {
      setSaving(true);

      await deleteCategoria(categoria.nombre);

      setMessage({
        type: 'success',
        text: 'Categoría eliminada correctamente'
      });

      if (editingCategoria === categoria.nombre) {
        resetForm();
      }

      await loadCategorias();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'No se pudo eliminar la categoría. Verifica si tiene personas famosas relacionadas.'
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
      header: 'Descripción',
      accessor: 'descripcion'
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Categorías</h1>
          <p>
            Administración de categorías para clasificar personas famosas.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={loadCategorias}
          disabled={loading}
        >
          {loading ? 'Cargando...' : 'Recargar'}
        </button>
      </div>

      <MessageBox type={message.type} message={message.text} />

      <form className="form-card" onSubmit={handleSubmit}>
        <h2>{isEditing ? 'Editar categoría' : 'Crear categoría'}</h2>

        <div className="form-grid">
          <FormInput
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ejemplo: Deportista"
            required
          />

          <FormInput
            label="Descripción"
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Descripción de la categoría"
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
                ? 'Actualizar categoría'
                : 'Crear categoría'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={categorias}
        actions={(categoria) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(categoria)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar la categoría ${categoria.nombre}?`}
              onConfirm={() => handleDelete(categoria)}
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

export default Categorias;