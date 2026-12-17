import { Award, BarChart3 } from "lucide-react";
import { CATEGORIA_LABELS, formatCLP } from "../../config/brand";
import Card from "../ui/Card";
import Badge from "../ui/Badge";

const BAR_COLORS = [
  "bg-brand-700",
  "bg-brand-600",
  "bg-brand-500",
  "bg-brand-500/70",
  "bg-stone-400",
];

export default function SalesCharts({ ventasPorCategoria = [], topPlatos = [] }) {
  const totalCategoriaVentas = ventasPorCategoria.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );
  const maxPlatoUnidades = Math.max(
    1,
    ...topPlatos.map((p) => Number(p.unidades || 0))
  );

  return (
    <div className="mb-8 grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
              Ventas por Categoría
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Participación sobre ingresos de pedidos no cancelados
            </p>
          </div>
          <BarChart3 className="h-5 w-5 text-brand-600 dark:text-brand-400" />
        </div>

        {ventasPorCategoria.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-500 dark:text-stone-400">
            Aún no hay ventas registradas por categoría.
          </p>
        ) : (
          <div className="space-y-4">
            {ventasPorCategoria.map((item, idx) => {
              const pct =
                totalCategoriaVentas > 0
                  ? Math.round((Number(item.total) / totalCategoriaVentas) * 100)
                  : 0;
              return (
                <div key={item.categoria}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-espresso dark:text-stone-100">
                      {CATEGORIA_LABELS[item.categoria] || item.categoria}
                    </span>
                    <span className="text-xs tabular-nums text-stone-600 dark:text-stone-400">
                      <strong className="text-espresso dark:text-stone-100">{formatCLP(item.total)}</strong> ·{" "}
                      {item.unidades} uds ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div
                      className={`h-full rounded-full transition-all ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
              Top Platos Más Pedidos
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Ranking por volumen de unidades solicitadas
            </p>
          </div>
          <Award className="h-5 w-5 text-brand-600 dark:text-brand-400" />
        </div>

        {topPlatos.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-500 dark:text-stone-400">
            Aún no hay platos suficientes para generar el ranking.
          </p>
        ) : (
          <div className="space-y-4">
            {topPlatos.map((plato, idx) => {
              const widthPct = Math.round(
                (Number(plato.unidades) / maxPlatoUnidades) * 100
              );
              return (
                <div key={plato.platoID}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-950/80 dark:text-brand-300">
                        {idx + 1}
                      </span>
                      <span className="truncate font-medium text-espresso dark:text-stone-100">
                        {plato.nombre}
                      </span>
                      <Badge tone="neutral" className="hidden sm:inline-flex">
                        {CATEGORIA_LABELS[plato.categoria] || plato.categoria}
                      </Badge>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-stone-600 dark:text-stone-400">
                      <strong className="text-espresso dark:text-stone-100">{plato.unidades}x</strong> ·{" "}
                      {formatCLP(plato.total)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div
                      className="h-full rounded-full bg-espresso transition-all dark:bg-brand-500"
                      style={{ width: `${Math.max(widthPct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
