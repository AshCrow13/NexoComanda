import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChefHat, ClipboardList, Package, UtensilsCrossed } from "lucide-react";
import { CATEGORIA_LABELS, formatCLP } from "../config/brand";
import { getPlatos } from "../services/plato.service";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";

const HIGHLIGHTS = [
  {
    icon: ClipboardList,
    title: "Comandas Multi-Plato",
    description:
      "Toma pedidos por mesa con cálculo automático en servidor y seguimiento de estados en tiempo real.",
  },
  {
    icon: ChefHat,
    title: "Recetas & Carta Dinámica",
    description:
      "Vincula cada plato con sus ingredientes necesarios y controla disponibilidad por categoría.",
  },
  {
    icon: Package,
    title: "Control de Stock & Alertas",
    description:
      "Supervisa bodegas, proveedores, stock mínimo de ingredientes y turnos del equipo desde un solo lugar.",
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    getPlatos({ disponibilidad: true })
      .then((platos) => setFeatured(platos.slice(0, 3)))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <div>
      <section className="bg-espresso text-white dark:border-b dark:border-stone-800 dark:bg-stone-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-22">
          <div className="max-w-2xl">
            <h1 className="font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Salón, cocina e inventario coordinados en tiempo real.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-stone-300 sm:text-lg">
              Explora la carta pública de ejemplo o ingresa al panel operativo con roles de
              Administrador, Jefe de Cocina, Chef y Mesero.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu">
                <Button size="lg">
                  <UtensilsCrossed className="h-5 w-5" />
                  Explorar Carta
                </Button>
              </Link>
              <Link to={isAuthenticated ? "/dashboard" : "/login"}>
                <Button variant="outlineLight" size="lg">
                  {isAuthenticated ? "Ir al Panel Operativo" : "Probar Demo por Roles"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900 md:grid-cols-3 md:divide-x md:divide-y-0">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="p-6">
                <div className="mb-3 flex items-center gap-2.5 text-brand-700 dark:text-brand-400">
                  <Icon className="h-5 w-5 shrink-0" />
                  <h2 className="font-sans text-base font-bold text-espresso dark:text-stone-100">
                    {item.title}
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="font-serif text-3xl font-bold text-espresso dark:text-stone-100">
                Sugerencias del Chef
              </h2>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                Una selección de nuestra carta actual disponible en salón.
              </p>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
            >
              Ver carta completa
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featured.map((plato) => (
              <Card key={plato.platoID} className="flex flex-col justify-between p-6">
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Badge tone="brand">
                      {CATEGORIA_LABELS[plato.categoria] || plato.categoria}
                    </Badge>
                    <span className="font-semibold tabular-nums text-brand-700 dark:text-brand-400">
                      {formatCLP(plato.precio)}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
                    {plato.nombre}
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{plato.descripcion}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
