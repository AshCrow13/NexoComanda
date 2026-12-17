import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import { applyThemeClass, getInitialTheme } from "./context/ThemeContext";
import Root from "./components/layout/Root";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import PedidosPage from "./pages/PedidosPage";
import CocinaPage from "./pages/CocinaPage";
import MesasPage from "./pages/MesasPage";
import GestionMenuPage from "./pages/GestionMenuPage";
import IngredientesPage from "./pages/IngredientesPage";
import InventarioPage from "./pages/InventarioPage";
import ProveedoresPage from "./pages/ProveedoresPage";
import EmpleadosPage from "./pages/EmpleadosPage";
import TurnosPage from "./pages/TurnosPage";
import PerfilPage from "./pages/PerfilPage";
import Error404 from "./pages/Error404";

const ALL_STAFF = ["Administrador", "JefeCocina", "Chef", "Mesero"];

const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    errorElement: <Error404 />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "menu", element: <MenuPage /> },
      { path: "login", element: <LoginPage /> },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute allowedRoles={ALL_STAFF}>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "pedidos",
        element: (
          <ProtectedRoute allowedRoles={ALL_STAFF}>
            <PedidosPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "cocina",
        element: (
          <ProtectedRoute allowedRoles={["Administrador", "JefeCocina", "Chef"]}>
            <CocinaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "mesas",
        element: (
          <ProtectedRoute allowedRoles={ALL_STAFF}>
            <MesasPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "gestion-menu",
        element: (
          <ProtectedRoute allowedRoles={["Administrador", "JefeCocina"]}>
            <GestionMenuPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "ingredientes",
        element: (
          <ProtectedRoute allowedRoles={["Administrador", "JefeCocina", "Chef"]}>
            <IngredientesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "inventario",
        element: (
          <ProtectedRoute allowedRoles={["Administrador", "JefeCocina", "Chef"]}>
            <InventarioPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "proveedores",
        element: (
          <ProtectedRoute allowedRoles={["Administrador", "JefeCocina"]}>
            <ProveedoresPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "turnos",
        element: (
          <ProtectedRoute allowedRoles={ALL_STAFF}>
            <TurnosPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "empleados",
        element: (
          <ProtectedRoute allowedRoles={["Administrador"]}>
            <EmpleadosPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "perfil",
        element: (
          <ProtectedRoute allowedRoles={ALL_STAFF}>
            <PerfilPage />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <Error404 /> },
    ],
  },
]);

applyThemeClass(getInitialTheme());

ReactDOM.createRoot(document.getElementById("root")).render(
  <RouterProvider router={router} />
);
