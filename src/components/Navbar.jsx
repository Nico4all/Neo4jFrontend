import { NavLink } from 'react-router-dom';

const menuItems = [
  { path: '/', label: 'Inicio' },
  { path: '/paises', label: 'Países' },
  { path: '/ciudades', label: 'Ciudades' },
  { path: '/categorias', label: 'Categorías' },
  { path: '/personas', label: 'Personas' },
  { path: '/sitios', label: 'Sitios' },
  { path: '/platos', label: 'Platos' },
  { path: '/usuarios', label: 'Usuarios' },
  { path: '/visitas', label: 'Visitas' },
  { path: '/consumos', label: 'Consumos' }
];

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="brand-mark">Neo4j</span>
        <div>
          <strong>Colombia y México</strong>
          <small>Frontend CRUD</small>
        </div>
      </div>

      <nav className="navbar-links">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;