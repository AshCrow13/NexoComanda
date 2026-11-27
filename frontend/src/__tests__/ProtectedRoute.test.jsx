import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

describe("ProtectedRoute", () => {
  it("redirige a /login si el usuario no está autenticado", () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      loading: false,
      hasRole: () => false,
    });

    render(
      <MemoryRouter initialEntries={["/privado"]}>
        <Routes>
          <Route path="/login" element={<div>Login View</div>} />
          <Route
            path="/privado"
            element={
              <ProtectedRoute allowedRoles={["Administrador"]}>
                <div>Secreto</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Login View")).toBeInTheDocument();
  });

  it("redirige a / si el rol no está autorizado", () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      loading: false,
      hasRole: () => false,
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/" element={<div>Inicio</div>} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["Administrador"]}>
                <div>Panel Admin</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Inicio")).toBeInTheDocument();
  });

  it("muestra el contenido cuando el rol tiene permiso", () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      loading: false,
      hasRole: () => true,
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["Administrador"]}>
                <div>Panel Admin</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Panel Admin")).toBeInTheDocument();
  });
});
