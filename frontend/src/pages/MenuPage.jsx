import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Settings2, UtensilsCrossed } from "lucide-react";
import { getPlatos } from "../services/plato.service";
import { CATEGORIA_LABELS, formatCLP } from "../config/brand";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";

const CATEGORIES = ["todas", "entrada", "plato_principal", "ensalada", "postre", "bebida"];

export default function MenuPage() {
  const { hasRole } = useAuth();
  const [platos, setPlatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoria, setCategoria] = useState("todas");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPlatos()
      .then((data) => setPlatos(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return platos.filter((plato) => {
      const matchesCat = categoria === "todas" || plato.categoria === categoria;
      const ingredientesText = (plato.ingredientes || [])
        .map((ing) => (ing.nombre || "").toLowerCase())
        .join(" ");
      const matchesSearch =
        !query ||
        plato.nombre.toLowerCase().includes(query) ||
        (plato.descripcion || "").toLowerCase().includes(query) ||
        ingredientesText.includes(query);
      return matchesCat && matchesSearch;
    });
  }, [platos, categoria, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Nuestra Carta"
        subtitle="Platos preparados al momento con ingredientes seleccionados de temporada."
        action={
          hasRole(["Administrador", "JefeCocina"]) && (
            <Link to="/gestion-menu">
              <Button size="sm">
                <Settings2 className="h-4 w-4" />
                Gestionar Carta
              </Button>
            </Link>
          )
        }
      />

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoria(cat)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                categoria === cat
                  ? "bg-brand-600 text-white shadow-sm"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
              }`}
            >
              {cat === "todas" ? "Todos" : CATEGORIA_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar plato o ingrediente..."
            className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      {loading ? (
        <Spinner label="Cargando carta..." />
      ) : error ? (
        <Card className="p-6 text-center text-sm text-red-600">{error}</Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No encontramos platos con ese criterio"
          description="Prueba seleccionando otra categoría o limpiando el buscador."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((plato) => (
            <Card key={plato.platoID} className="flex flex-col justify-between p-6">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                    {CATEGORIA_LABELS[plato.categoria] || plato.categoria}
                  </span>
                  {!plato.disponibilidad && (
                    <Badge tone="danger">Agotado</Badge>
                  )}
                </div>
                <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
                  {plato.nombre}
                </h2>
                <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                  {plato.descripcion || "Especialidad de la casa."}
                </p>
                {plato.ingredientes?.length > 0 && (
                  <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
                    Ingredientes:{" "}
                    {plato.ingredientes.map((ing) => ing.nombre).join(", ")}
                  </p>
                )}
              </div>
              <div className="mt-5 flex items-center justify-end border-t border-stone-100 pt-4 dark:border-stone-800">
                <span className="text-lg font-bold tabular-nums text-espresso dark:text-stone-100">
                  {formatCLP(plato.precio)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
