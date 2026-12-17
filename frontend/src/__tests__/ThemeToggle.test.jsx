import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import { ThemeProvider } from "../context/ThemeContext";
import { ToastProvider } from "../components/ui/ToastContext";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    logout: vi.fn(),
    hasRole: () => false,
  }),
}));

describe("ThemeToggle global en Navbar", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("permite alternar modo oscuro globalmente desde Navbar y persiste en localStorage", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <ToastProvider>
            <Navbar />
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    const toggleButtons = screen.getAllByRole("button", { name: /Cambiar a modo oscuro/i });
    expect(toggleButtons.length).toBeGreaterThanOrEqual(1);
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    fireEvent.click(toggleButtons[0]);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(window.localStorage.getItem("nexocomanda_theme")).toBe("dark");

    const lightButtons = screen.getAllByRole("button", { name: /Cambiar a modo claro/i });
    expect(lightButtons[0]).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(lightButtons[0]);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(window.localStorage.getItem("nexocomanda_theme")).toBe("light");
  });
});
