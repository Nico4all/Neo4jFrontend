import { useEffect, useMemo, useState } from 'react';

import {
  getUsuarios,
  createUsuario,
  updateUsuario,
  deleteUsuario
} from '../api/usuarioApi';

import { getPaises } from '../api/paisApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';

const initialForm = {
  id_usuario: '',
  nombre: '',
  correo: '',
  pais_origen: ''
};

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [paises, setPaises] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingUsuario, setEditingUsuario] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingUsuario);

  const paisOptions = useMemo(() => {
    return paises.map((pais) => ({
      value: pais.nombre,
      label: pais.nombre
    }));
  }, [paises]);

  async function loadInitialData() {
    try {
      setLoading(true);

      const [usuariosData, paisesData] = await Promise.all([
        getUsuarios(),
        getPaises()
      ]);

      setUsuarios(usuariosData);
      setPaises(paisesData);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando usuarios'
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
    setEditingUsuario(null);
    setMessage({
      type: '',
      text: ''
    });
  }

  function handleEdit(usuario) {
    setEditingUsuario(usuario.id_usuario);

    setForm({
      id_usuario: usuario.id_usuario || '',
      nombre: usuario.nombre || '',
      correo: usuario.correo || '',
      pais_origen: usuario.pais_origen || ''
    });

    setMessage({
      type: 'info',
      text: `Editando el usuario ${usuario.nombre}`
    });
  }

  function validateForm() {
    if (!form.id_usuario.trim()) return 'El ID del usuario es obligatorio';
    if (!form.nombre.trim()) return 'El nombre es obligatorio';
    if (!form.correo.trim()) return 'El correo es obligatorio';
    if (!form.pais_origen.trim()) return 'El país de origen es obligatorio';

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo);

    if (!correoValido) {
      return 'El correo no tiene un formato válido';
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
          nombre: form.nombre.trim(),
          correo: form.correo.trim(),
          pais_origen: form.pais_origen.trim()
        });

        await updateUsuario(editingUsuario, payload);

        resetForm();

        setMessage({
          type: 'success',
          text: 'Usuario actualizado correctamente'
        });
      } else {
        const payload = cleanPayload({
          id_usuario: form.id_usuario.trim(),
          nombre: form.nombre.trim(),
          correo: form.correo.trim(),
          pais_origen: form.pais_origen.trim()
        });

        await createUsuario(payload);

        resetForm();

        setMessage({
          type: 'success',
          text: 'Usuario creado correctamente'
        });
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error guardando usuario'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(usuario) {
    try {
      setSaving(true);

      await deleteUsuario(usuario.id_usuario);

      setMessage({
        type: 'success',
        text: 'Usuario eliminado correctamente'
      });

      if (editingUsuario === usuario.id_usuario) {
        resetForm();
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'No se pudo eliminar el usuario. Verifica si tiene visitas o consumos relacionados.'
      });
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      header: 'ID Usuario',
      accessor: 'id_usuario'
    },
    {
      header: 'Nombre',
      accessor: 'nombre'
    },
    {
      header: 'Correo',
      accessor: 'correo'
    },
    {
      header: 'País origen',
      accessor: 'pais_origen'
    },
    {
      header: 'Visitas',
      accessor: 'total_visitas'
    },
    {
      header: 'Consumos',
      accessor: 'total_consumos'
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Usuarios</h1>
          <p>
            Administración de usuarios registrados en la base de datos.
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
        <h2>{isEditing ? 'Editar usuario' : 'Crear usuario'}</h2>

        <div className="form-grid">
          <FormInput
            label="ID Usuario"
            name="id_usuario"
            value={form.id_usuario}
            onChange={handleChange}
            placeholder="Ejemplo: U006"
            required
            disabled={isEditing}
          />

          <FormInput
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ejemplo: Daniela Pérez"
            required
          />

          <FormInput
            label="Correo"
            name="correo"
            type="email"
            value={form.correo}
            onChange={handleChange}
            placeholder="Ejemplo: daniela@example.com"
            required
          />

          <FormInput
            label="País de origen"
            name="pais_origen"
            value={form.pais_origen}
            onChange={handleChange}
            options={paisOptions}
            required
          />
        </div>

        {isEditing && (
          <div className="message-box warning" style={{ marginTop: '16px' }}>
            El ID del usuario no se modifica desde este formulario porque se usa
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
                ? 'Actualizar usuario'
                : 'Crear usuario'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={usuarios}
        actions={(usuario) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(usuario)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar el usuario ${usuario.nombre}?`}
              onConfirm={() => handleDelete(usuario)}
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

export default Usuarios;