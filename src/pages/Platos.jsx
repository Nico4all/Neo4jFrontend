import { useEffect, useMemo, useState } from 'react';

import {
  getPlatos,
  createPlato,
  updatePlato,
  deletePlato
} from '../api/platoApi';

import { getPaises } from '../api/paisApi';
import { getSitios } from '../api/sitioApi';

import DataTable from '../components/DataTable';
import FormInput from '../components/FormInput';
import MessageBox from '../components/MessageBox';
import ConfirmButton from '../components/ConfirmButton';

import { cleanPayload } from '../utils/cleanPayload';

const initialForm = {
  nombre: '',
  tipo: '',
  pais: '',
  sitio: '',
  precio: '',
  moneda: ''
};

const tipoOptions = [
  { value: 'Plato tradicional', label: 'Plato tradicional' },
  { value: 'Plato fuerte tradicional', label: 'Plato fuerte tradicional' },
  { value: 'Comida típica', label: 'Comida típica' },
  { value: 'Postre tradicional', label: 'Postre tradicional' },
  { value: 'Bebida tradicional', label: 'Bebida tradicional' },
  { value: 'Entrada tradicional', label: 'Entrada tradicional' }
];

const monedaOptions = [
  { value: 'COP', label: 'COP - Peso colombiano' },
  { value: 'MXN', label: 'MXN - Peso mexicano' },
  { value: 'USD', label: 'USD - Dólar estadounidense' }
];

function formatOferta(oferta) {
  if (!oferta?.sitio?.nombre) return null;

  const precio = oferta.precio ?? '-';
  const moneda = oferta.moneda || '';

  return `${oferta.sitio.nombre} (${precio} ${moneda})`;
}

function Platos() {
  const [platos, setPlatos] = useState([]);
  const [paises, setPaises] = useState([]);
  const [sitios, setSitios] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingPlato, setEditingPlato] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    type: '',
    text: ''
  });

  const isEditing = Boolean(editingPlato);

  const paisOptions = useMemo(() => {
    return paises.map((pais) => ({
      value: pais.nombre,
      label: pais.nombre
    }));
  }, [paises]);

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

      const [platosData, paisesData, sitiosData] = await Promise.all([
        getPlatos(),
        getPaises(),
        getSitios()
      ]);

      setPlatos(platosData);
      setPaises(paisesData);
      setSitios(sitiosData);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Error cargando platos'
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
    setEditingPlato(null);
  }

  function handleEdit(plato) {
    const paisNombre = plato.pais?.nombre || '';
    const primeraOferta = plato.ofertas?.[0];

    setEditingPlato({
      nombre: plato.nombre,
      pais: paisNombre
    });

    setForm({
      nombre: plato.nombre || '',
      tipo: plato.tipo || '',
      pais: paisNombre,
      sitio: primeraOferta?.sitio?.nombre || '',
      precio: primeraOferta?.precio ?? '',
      moneda: primeraOferta?.moneda || ''
    });

    setMessage({
      type: 'info',
      text: `Editando el plato ${plato.nombre}`
    });
  }

  function validateForm() {
    if (!form.nombre.trim()) return 'El nombre del plato es obligatorio';
    if (!form.tipo.trim()) return 'El tipo del plato es obligatorio';
    if (!form.pais.trim()) return 'El país es obligatorio';

    if (!isEditing) {
      if (!form.sitio.trim()) return 'El sitio es obligatorio';
      if (form.precio === '') return 'El precio es obligatorio';
      if (!form.moneda.trim()) return 'La moneda es obligatoria';
    }

    if (isEditing && form.sitio.trim()) {
      if (form.precio === '') {
        return 'Para actualizar la oferta debes indicar el precio';
      }

      if (!form.moneda.trim()) {
        return 'Para actualizar la oferta debes indicar la moneda';
      }
    }

    if (form.precio !== '' && Number(form.precio) < 0) {
      return 'El precio no puede ser negativo';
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
        const payloadBase = {
          nuevoNombre: form.nombre.trim(),
          tipo: form.tipo.trim()
        };

        const payloadOferta = form.sitio.trim()
          ? {
              sitioOferta: form.sitio.trim(),
              precio: Number(form.precio),
              moneda: form.moneda.trim()
            }
          : {};

        const payload = cleanPayload({
          ...payloadBase,
          ...payloadOferta
        });

        await updatePlato(
          editingPlato.pais,
          editingPlato.nombre,
          payload
        );

        resetForm();

        setMessage({
          type: 'success',
          text: 'Plato actualizado correctamente'
        });
      } else {
        const payload = cleanPayload({
          nombre: form.nombre.trim(),
          tipo: form.tipo.trim(),
          pais: form.pais.trim(),
          sitio: form.sitio.trim(),
          precio: Number(form.precio),
          moneda: form.moneda.trim()
        });

        await createPlato(payload);

        resetForm();

        setMessage({
          type: 'success',
          text: 'Plato creado correctamente'
        });
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'Error guardando plato. Verifica que exista el país y el sitio indicado.'
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(plato) {
    const paisNombre = plato.pais?.nombre;

    if (!paisNombre) {
      setMessage({
        type: 'error',
        text: 'No se pudo identificar el país del plato'
      });

      return;
    }

    try {
      setSaving(true);

      await deletePlato(paisNombre, plato.nombre);

      setMessage({
        type: 'success',
        text: 'Plato eliminado correctamente'
      });

      if (
        editingPlato?.nombre === plato.nombre &&
        editingPlato?.pais === paisNombre
      ) {
        resetForm();
      }

      await loadInitialData();
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.message ||
          'No se pudo eliminar el plato. Verifica si tiene consumos relacionados.'
      });
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      header: 'Plato',
      accessor: 'nombre'
    },
    {
      header: 'Tipo',
      accessor: 'tipo'
    },
    {
      header: 'País',
      accessor: 'pais.nombre'
    },
    {
      header: 'Sitios / Precio',
      render: (plato) => {
        const ofertas = plato.ofertas
          ?.map(formatOferta)
          .filter(Boolean)
          .join(', ');

        return ofertas || '-';
      }
    }
  ];

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">CRUD</p>
          <h1>Platos</h1>
          <p>
            Administración de platos tradicionales, país de origen, sitio donde
            se consiguen, precio y moneda.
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
        <h2>{isEditing ? 'Editar plato' : 'Crear plato'}</h2>

        <div className="form-grid">
          <FormInput
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ejemplo: Ajiaco santafereño"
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
            disabled={isEditing}
          />

          <FormInput
            label={isEditing ? 'Sitio de oferta' : 'Sitio'}
            name="sitio"
            value={form.sitio}
            onChange={handleChange}
            options={sitioOptions}
            required={!isEditing}
          />

          <FormInput
            label="Precio"
            name="precio"
            type="number"
            value={form.precio}
            onChange={handleChange}
            placeholder="Ejemplo: 35000"
            required={!isEditing}
          />

          <FormInput
            label="Moneda"
            name="moneda"
            value={form.moneda}
            onChange={handleChange}
            options={monedaOptions}
            required={!isEditing}
          />
        </div>

        {isEditing && (
          <div className="message-box warning" style={{ marginTop: '16px' }}>
            El país del plato no se modifica desde este formulario. Para
            actualizar o agregar una oferta, selecciona sitio, precio y moneda.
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
                ? 'Actualizar plato'
                : 'Crear plato'}
          </button>
        </div>
      </form>

      <DataTable
        columns={columns}
        data={platos}
        actions={(plato) => (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleEdit(plato)}
              disabled={saving}
            >
              Editar
            </button>

            <ConfirmButton
              message={`¿Seguro que deseas eliminar el plato ${plato.nombre}?`}
              onConfirm={() => handleDelete(plato)}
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

export default Platos;