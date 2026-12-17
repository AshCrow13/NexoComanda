import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PedidosPage from "../pages/PedidosPage";
import { ToastProvider } from "../components/ui/ToastContext";
import * as pedidoService from "../services/pedido.service";
import * as mesaService from "../services/mesa.service";
import * as platoService from "../services/plato.service";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    hasRole: () => true,
  }),
}));

const MOCK_MESAS = [
  { mesaID: 1, nombre: "Mesa 1", capacidad: 4, estado: "disponible" },
];

const MOCK_PLATOS = [
  { platoID: 10, nombre: "Lomo Vetado", precio: 18500, disponibilidad: true },
  { platoID: 11, nombre: "Limonada Menta", precio: 4500, disponibilidad: true },
];

const MOCK_PEDIDOS = [
  {
    pedidoID: 7,
    estado: "pendiente",
    total: 18500,
    notas: "",
    mesaID: 1,
    mesa: { mesaID: 1, nombre: "Mesa 1", estado: "ocupada" },
    empleado: { nombre: "Lucas Morales" },
    detalles: [
      { detalleID: 100, platoID: 10, platoNombre: "Lomo Vetado", cantidad: 1, subtotal: 18500 },
    ],
  },
];

describe("PedidosPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(mesaService, "getMesas").mockResolvedValue(MOCK_MESAS);
    vi.spyOn(platoService, "getPlatos").mockResolvedValue(MOCK_PLATOS);
  });

  it("permite armar comanda multi-plato con alerta de stock bajo y cancelar pedido con reposición", async () => {
    vi.spyOn(pedidoService, "getPedidos").mockResolvedValue(MOCK_PEDIDOS);
    const createSpy = vi.spyOn(pedidoService, "createPedido").mockResolvedValue({
      pedidoID: 8,
      alertasStockBajo: [{ nombre: "Lomo Vetado", cantidad: 1, unidad: "porciones" }],
    });
    const updateSpy = vi
      .spyOn(pedidoService, "updatePedidoEstado")
      .mockResolvedValue({ pedidoID: 7, estado: "cancelado", stockRepuesto: true });

    render(
      <MemoryRouter>
        <ToastProvider>
          <PedidosPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Pedido #7/i)).toBeInTheDocument();
    });

    const selectMesa = screen.getByRole("combobox");
    fireEvent.change(selectMesa, { target: { value: "1" } });

    fireEvent.click(screen.getByRole("button", { name: /Lomo Vetado/i }));
    fireEvent.click(screen.getByRole("button", { name: /Limonada Menta/i }));
    fireEvent.click(screen.getByRole("button", { name: /Enviar Pedido a Cocina/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith({
        mesaID: 1,
        notas: "",
        items: [
          { platoID: 10, cantidad: 1 },
          { platoID: 11, cantidad: 1 },
        ],
      });
      expect(screen.getByText(/Stock bajo: Lomo Vetado \(1 porciones\)/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /^Cancelar$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Confirmar cancelación/i }));
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(7, "cancelado");
      expect(screen.getByText(/Pedido #7 cancelado y stock repuesto en inventario/i)).toBeInTheDocument();
    });
  });
});
