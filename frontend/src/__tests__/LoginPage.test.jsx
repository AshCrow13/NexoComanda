import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import { ToastProvider } from "../components/ui/ToastContext";

const mockLogin = vi.fn().mockResolvedValue({ nombre: "Camila Rojas", rol: "Administrador" });

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    login: mockLogin,
  }),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    mockLogin.mockClear();
  });

  it("rellena credenciales demo al pulsar Rellenar y envía el formulario", async () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <LoginPage />
        </ToastProvider>
      </MemoryRouter>
    );

    const fillButtons = screen.getAllByRole("button", { name: "Rellenar" });
    fireEvent.click(fillButtons[0]);

    expect(screen.getByLabelText("Correo electrónico")).toHaveValue("admin@nexocomanda.cl");
    expect(screen.getByLabelText("Contraseña")).toHaveValue("Demo1234!");

    fireEvent.click(screen.getByRole("button", { name: /Iniciar sesión/i }));
    await screen.findByText(/Portal del Equipo/i);
    expect(mockLogin).toHaveBeenCalledWith({
      email: "admin@nexocomanda.cl",
      password: "Demo1234!",
    });
  });
});
