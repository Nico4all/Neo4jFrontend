import { createBrowserRouter } from "react-router-dom";

import Layout from "./components/Layout";
import Home from "./pages/Home";
import Paises from "./pages/Paises";
import Ciudades from "./pages/Ciudades";
import Categorias from "./pages/Categorias";
import Personas from "./pages/Personas";
import Sitios from "./pages/Sitios";
import Platos from "./pages/Platos";
import Usuarios from "./pages/Usuarios";
import Visitas from "./pages/Visitas";
import Consumos from "./pages/Consumos";

function ModuloPendiente({ titulo }) {
  return (
    <section className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Módulo pendiente</p>
          <h1>{titulo}</h1>
        </div>
      </div>

      <div className="card">
        <p>
          Este módulo todavía no tiene CRUD en el frontend. Se construirá en el
          orden definido para consumir la API de Express.
        </p>
      </div>
    </section>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "paises",
        element: <Paises />,
      },
      {
        path: "ciudades",
        element: <Ciudades />,
      },
      {
        path: "categorias",
        element: <Categorias />,
      },
      {
        path: "personas",
        element: <Personas />,
      },
      {
        path: "sitios",
        element: <Sitios />,
      },
      {
        path: "platos",
        element: <Platos />,
      },
      {
        path: "usuarios",
        element: <Usuarios />,
      },
      {
        path: "visitas",
        element: <Visitas />,
      },
      {
        path: "consumos",
        element: <Consumos />,
      },
    ],
  },
]);
