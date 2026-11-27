import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChefHat, ClipboardList, Layers, UtensilsCrossed } from "lucide-react";
import { BRAND, CATEGORIA_LABELS, formatCLP } from "../config/brand";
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
    icon: Layers,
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
      <section className="relative overflow-hidden bg-espresso text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(184,107,43,0.35),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="max-w-2xl">
            <Badge tone="brand" className="mb-4 bg-brand-600/20 text-brand-200 ring-brand-500/40">
              {BRAND.tagline}
            </Badge>
            <h1 className="font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Sabor artesanal en cada plato, precisión total en cocina.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-stone-300 sm:text-lg">
              {BRAND.name} integra la carta pública del restaurante con la operación completa de
              mesas, comandas multi-plato, recetas, bodegas y turnos del personal.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu">
                <Button size="lg">
                  <UtensilsCrossed className="h-5 w-5" />
                  Explorar Carta
                </Button>
              </Link>
              <Link to={isAuthenticated ? "/dashboard" : "/login"}>
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-stone-600 bg-white/10 text-white hover:bg-white/20"
                >
                  {isAuthenticated ? "Ir al Panel Operativo" : "Probar Demo por Roles"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-6">
                <div className="mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="font-serif text-xl font-semibold text-espresso">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="font-serif text-3xl font-bold text-espresso">
                Sugerencias del Chef
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Una selección de nuestra carta actual disponible en salón.
              </p>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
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
                    <span className="font-semibold text-brand-700">
                      {formatCLP(plato.precio)}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-espresso">
                    {plato.nombre}
                  </h3>
                  <p className="mt-2 text-sm text-stone-600">{plato.descripcion}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
