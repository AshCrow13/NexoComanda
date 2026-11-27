import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Flame, LogOut, Menu, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { BRAND } from "../../config/brand";
import Badge from "../ui/Badge";
import Button from "../ui/Button";

const NAV_ITEMS = [
  { to: "/", label: "Inicio", roles: null, end: true },
  { to: "/menu", label: "Carta", roles: null },
  {
    to: "/dashboard",
    label: "Panel",
    roles: ["Administrador", "JefeCocina", "Chef", "Mesero"],
  },
  {
    to: "/pedidos",
    label: "Pedidos",
    roles: ["Administrador", "JefeCocina", "Chef", "Mesero"],
  },
  {
    to: "/cocina",
    label: "Cocina (KDS)",
    roles: ["Administrador", "JefeCocina", "Chef"],
  },
  {
    to: "/mesas",
    label: "Mesas",
    roles: ["Administrador", "JefeCocina", "Chef", "Mesero"],
  },
  {
    to: "/gestion-menu",
    label: "Gestión Carta",
    roles: ["Administrador", "JefeCocina"],
  },
  {
    to: "/ingredientes",
    label: "Ingredientes",
    roles: ["Administrador", "JefeCocina", "Chef"],
  },
  {
    to: "/inventario",
    label: "Inventario",
    roles: ["Administrador", "JefeCocina", "Chef"],
  },
  {
    to: "/proveedores",
    label: "Proveedores",
    roles: ["Administrador", "JefeCocina"],
  },
  {
    to: "/turnos",
    label: "Turnos",
    roles: ["Administrador", "JefeCocina", "Chef", "Mesero"],
  },
  {
    to: "/empleados",
    label: "Equipo",
    roles: ["Administrador"],
  },
];

export default function Navbar() {
  const { user, isAuthenticated, logout, hasRole } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || (isAuthenticated && hasRole(item.roles))
  );

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif text-xl font-bold tracking-tight text-espresso">
              {BRAND.name}
            </span>
            <span className="hidden text-[11px] text-stone-500 sm:block">
              {BRAND.tagline}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-espresso"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/perfil"
                className="flex items-center gap-2 rounded-lg border border-stone-200 bg-cream px-3 py-1.5 text-sm transition hover:border-brand-300"
              >
                <User className="h-4 w-4 text-brand-600" />
                <span className="font-medium text-espresso">{user.nombre}</span>
                <Badge tone="brand">{user.rol}</Badge>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} title="Cerrar sesión">
                <LogOut className="h-4 w-4" />
                Salir
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button size="sm">Acceso Staff</Button>
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
          aria-label="Abrir menú"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {visibleItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-stone-700 hover:bg-stone-100"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 border-t border-stone-100 pt-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <Link
                  to="/perfil"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 text-sm font-medium text-espresso"
                >
                  <User className="h-4 w-4 text-brand-600" />
                  <span>{user.nombre}</span>
                  <Badge tone="brand">{user.rol}</Badge>
                </Link>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Salir
                </Button>
              </div>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="block">
                <Button className="w-full">Acceso Staff</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
