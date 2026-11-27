import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MenuPage from "../pages/MenuPage";
import * as platoService from "../services/plato.service";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    hasRole: () => false,
  }),
}));

describe("MenuPage", () => {
  it("renderiza platos y filtra por categoría y buscador", async () => {
    vi.spyOn(platoService, "getPlatos").mockResolvedValue([
      {
        platoID: 1,
        nombre: "Lomo Vetado",
        descripcion: "Corte a la brasa",
        categoria: "plato_principal",
        precio: 16900,
        disponibilidad: true,
        ingredientes: [{ nombre: "Lomo vetado" }],
      },
      {
        platoID: 2,
        nombre: "Volcán de Chocolate",
        descripcion: "Postre tibio",
        categoria: "postre",
        precio: 5900,
        disponibilidad: true,
        ingredientes: [{ nombre: "Chocolate bitter" }],
      },
    ]);

    render(
      <MemoryRouter>
        <MenuPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Lomo Vetado")).toBeInTheDocument();
      expect(screen.getByText("Volcán de Chocolate")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Postres" }));
    expect(screen.queryByText("Lomo Vetado")).not.toBeInTheDocument();
    expect(screen.getByText("Volcán de Chocolate")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Todos" }));
    fireEvent.change(screen.getByPlaceholderText(/Buscar plato/i), {
      target: { value: "Lomo" },
    });
    expect(screen.getByText("Lomo Vetado")).toBeInTheDocument();
    expect(screen.queryByText("Volcán de Chocolate")).not.toBeInTheDocument();
  });
});
