import { Link } from 'react-router-dom';

const modules = [
  {
    title: 'Países',
    description: 'CRUD de Colombia y México.',
    path: '/paises'
  },
  {
    title: 'Ciudades',
    description: 'Ciudades asociadas a cada país.',
    path: '/ciudades'
  },
  {
    title: 'Categorías',
    description: 'Categorías para personas famosas.',
    path: '/categorias'
  },
  {
    title: 'Personas famosas',
    description: 'Personas relacionadas con ciudad, país y categoría.',
    path: '/personas'
  },
  {
    title: 'Sitios',
    description: 'Sitios turísticos o comerciales por ciudad.',
    path: '/sitios'
  },
  {
    title: 'Platos',
    description: 'Comidas típicas, sitio donde se consiguen y precio.',
    path: '/platos'
  },
  {
    title: 'Usuarios',
    description: 'Usuarios registrados en la base de datos.',
    path: '/usuarios'
  },
  {
    title: 'Visitas',
    description: 'Historial de sitios visitados por usuarios.',
    path: '/visitas'
  },
  {
    title: 'Consumos',
    description: 'Platos consumidos, valor pagado y lugar.',
    path: '/consumos'
  }
];

function Home() {
  return (
    <section className="page">
      <div className="hero-section">
        <p className="eyebrow">Proyecto Base de Datos 2</p>
        <h1>API Neo4j Colombia y México</h1>
        <p className="hero-description">
          Frontend sencillo en React para consumir la API REST construida con
          Express y Neo4j Aura.
        </p>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <span>9</span>
          <p>Módulos CRUD</p>
        </div>

        <div className="summary-card">
          <span>2</span>
          <p>Países base</p>
        </div>

        <div className="summary-card">
          <span>Neo4j</span>
          <p>Base de datos de grafos</p>
        </div>
      </div>

      <div className="module-grid">
        {modules.map((module) => (
          <Link key={module.path} to={module.path} className="module-card">
            <h2>{module.title}</h2>
            <p>{module.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Home;