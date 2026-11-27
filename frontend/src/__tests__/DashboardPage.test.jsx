import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DashboardPage from "../pages/DashboardPage";
import { ToastProvider } from "../components/ui/ToastContext";
import * as dashboardService from "../services/dashboard.service";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: { nombre: "Camila Rojas", rol: "Administrador" },
    hasRole: () => true,
  }),
}));

const MOCK_RESUMEN = {
  pedidosActivos: 2,
  totalPedidos: 4,
  pedidosPorEstado: { pendiente: 1, en_preparacion: 1, entregado: 2 },
  mesasDisponibles: 4,
  mesasOcupadas: 2,
  totalMesas: 6,
  platosDisponibles: 10,
  totalPlatos: 10,
  ingredientesBajoStock: [],
  turnosHoy: [],
  ventasTotales: 72000,
  ticketPromedio: 18000,
  ventasPorCategoria: [
    { categoria: "plato_principal", total: 54000, unidades: 3 },
    { categoria: "postre", total: 18000, unidades: 3 },
  ],
  topPlatos: [
    { platoID: 1, nombre: "Lomo Vetado", categoria: "plato_principal", unidades: 3, total: 54000 },
  ],
};

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("muestra gráficos de ventas, top platos y permite exportar CSV", async () => {
    vi.spyOn(dashboardService, "getDashboardResumen").mockResolvedValue(MOCK_RESUMEN);
    const exportSpy = vi
      .spyOn(dashboardService, "exportPedidosCsv")
      .mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <ToastProvider>
          <DashboardPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Ventas por Categoría")).toBeInTheDocument();
      expect(screen.getByText("Top Platos Más Pedidos")).toBeInTheDocument();
      expect(screen.getByText("Lomo Vetado")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Exportar CSV/i }));
    await waitFor(() => {
      expect(exportSpy).toHaveBeenCalledTimes(1);
    });
  });
});
