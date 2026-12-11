import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import GestionMenuPage from "../pages/GestionMenuPage";
import { ToastProvider } from "../components/ui/ToastContext";
import * as platoService from "../services/plato.service";
import * as ingredienteService from "../services/ingrediente.service";

const MOCK_PLATOS = [
  {
    platoID: 1,
    nombre: "Ceviche Clásico",
    descripcion: "Pesca del día con leche de tigre",
    categoria: "entrada",
    precio: 12900,
    disponibilidad: true,
    ingredientes: [{ ingredienteID: 1, nombre: "Reineta", cantidadNecesaria: 1, unidad: "porcion" }],
  },
  {
    platoID: 2,
    nombre: "Tiramisú",
    descripcion: "Postre italiano artesanal",
    categoria: "postre",
    precio: 6500,
    disponibilidad: true,
    ingredientes: [{ ingredienteID: 2, nombre: "Mascarpone", cantidadNecesaria: 1, unidad: "porcion" }],
  },
];

const MOCK_INGREDIENTES = [
  { ingredienteID: 1, nombre: "Reineta", unidad: "porcion" },
  { ingredienteID: 2, nombre: "Mascarpone", unidad: "porcion" },
];

describe("GestionMenuPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(platoService, "getPlatos").mockResolvedValue(MOCK_PLATOS);
    vi.spyOn(ingredienteService, "getIngredientes").mockResolvedValue(MOCK_INGREDIENTES);
  });

  it("filtra platos, valida receta requerida y crea un nuevo plato", async () => {
    const createSpy = vi.spyOn(platoService, "createPlato").mockResolvedValue({ platoID: 3 });

    render(
      <MemoryRouter>
        <ToastProvider>
          <GestionMenuPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Ceviche Clásico")).toBeInTheDocument();
      expect(screen.getByText("Tiramisú")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText(/Buscar plato/i), {
      target: { value: "Ceviche" },
    });
    expect(screen.getByText("Ceviche Clásico")).toBeInTheDocument();
    expect(screen.queryByText("Tiramisú")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Nuevo Plato/i }));

    const form = screen.getByRole("dialog").querySelector("form");
    const inputs = form.querySelectorAll("input");
    fireEvent.change(inputs[0], { target: { value: "Empanada de Pino" } });
    fireEvent.change(inputs[1], { target: { value: "4500" } });

    fireEvent.submit(form);
    await waitFor(() => {
      expect(screen.getByText(/Selecciona al menos un ingrediente/i)).toBeInTheDocument();
    });
    expect(createSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText(/Reineta/i));
    fireEvent.submit(form);

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          nombre: "Empanada de Pino",
          precio: 4500,
          ingredientes: [{ ingredienteID: 1, cantidadNecesaria: 1 }],
        })
      );
    });
  });
});
