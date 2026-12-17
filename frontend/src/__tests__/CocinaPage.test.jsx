import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CocinaPage from "../pages/CocinaPage";
import { ThemeProvider } from "../context/ThemeContext";
import { ToastProvider } from "../components/ui/ToastContext";
import * as pedidoService from "../services/pedido.service";

const MOCK_PEDIDOS = [
  {
    pedidoID: 1,
    fecha: new Date().toISOString(),
    estado: "pendiente",
    notas: "Sin cebolla",
    mesa: { nombre: "Mesa 1" },
    empleado: { nombre: "Lucas Morales" },
    detalles: [{ detalleID: 11, platoNombre: "Lomo Vetado", cantidad: 2 }],
  },
  {
    pedidoID: 2,
    fecha: new Date().toISOString(),
    estado: "en_preparacion",
    notas: "",
    mesa: { nombre: "Mesa 2" },
    empleado: { nombre: "Lucas Morales" },
    detalles: [{ detalleID: 12, platoNombre: "Salmón Grillado", cantidad: 1 }],
  },
  {
    pedidoID: 3,
    fecha: new Date().toISOString(),
    estado: "listo",
    notas: "",
    mesa: { nombre: "Mesa 3" },
    empleado: { nombre: "Lucas Morales" },
    detalles: [{ detalleID: 13, platoNombre: "Provoleta", cantidad: 1 }],
  },
  {
    pedidoID: 4,
    fecha: new Date().toISOString(),
    estado: "entregado",
    notas: "",
    mesa: { nombre: "Mesa 4" },
    empleado: { nombre: "Lucas Morales" },
    detalles: [{ detalleID: 14, platoNombre: "Postre Oculto", cantidad: 1 }],
  },
];

describe("CocinaPage (KDS)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("muestra solo comandas activas por columna, permite avanzar estado y alternar modo oscuro", async () => {
    vi.spyOn(pedidoService, "getPedidos").mockResolvedValue(MOCK_PEDIDOS);
    const updateSpy = vi
      .spyOn(pedidoService, "updatePedidoEstado")
      .mockResolvedValue({ pedidoID: 1, estado: "en_preparacion" });

    render(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <CocinaPage />
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Comanda #1")).toBeInTheDocument();
      expect(screen.getByText("Comanda #2")).toBeInTheDocument();
      expect(screen.getByText("Comanda #3")).toBeInTheDocument();
    });

    expect(screen.queryByText("Comanda #4")).not.toBeInTheDocument();
    expect(screen.getByText("Nota: Sin cebolla")).toBeInTheDocument();
    expect(screen.getByText("Lomo Vetado")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Comenzar preparación/i }));
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(1, "en_preparacion");
    });

    const board = screen.getByTestId("kds-board");
    expect(board).toHaveAttribute("data-theme", "light");
    fireEvent.click(screen.getByRole("button", { name: /Modo oscuro/i }));
    expect(board).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
