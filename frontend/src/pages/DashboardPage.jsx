import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Armchair,
  CalendarClock,
  ClipboardList,
  DollarSign,
  Download,
  UtensilsCrossed,
} from "lucide-react";
import { exportPedidosCsv, getDashboardResumen } from "../services/dashboard.service";
import { ESTADO_PEDIDO_LABELS, ESTADO_PEDIDO_TONES, formatCLP } from "../config/brand";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import SalesCharts from "../components/dashboard/SalesCharts";

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const { showToast } = useToast();
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboardResumen()
      .then(setResumen)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await exportPedidosCsv();
      showToast("Reporte CSV descargado");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <Spinner label="Cargando métricas operativas..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Card className="p-6 text-center text-red-600">{error}</Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title={`Hola, ${user?.nombre}`}
        subtitle={`Resumen operativo en tiempo real · Rol: ${user?.rol}`}
        action={
          <div className="flex flex-wrap gap-2">
            {hasRole(["Administrador", "JefeCocina"]) && (
              <Button
                size="sm"
                variant="secondary"
                disabled={exporting}
                onClick={handleExportCsv}
              >
                <Download className="h-4 w-4" />
                {exporting ? "Exportando..." : "Exportar CSV"}
              </Button>
            )}
            {hasRole(["Administrador", "JefeCocina", "Chef"]) && (
              <Link to="/cocina">
                <Button size="sm" variant="secondary">
                  Abrir Cocina (KDS)
                </Button>
              </Link>
            )}
            <Link to="/pedidos">
              <Button size="sm">Ir a Pedidos</Button>
            </Link>
          </div>
        }
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-sm font-medium">Pedidos Activos</span>
            <ClipboardList className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-espresso dark:text-stone-100">{resumen.pedidosActivos}</p>
          <p className="mt-1 text-xs tabular-nums text-stone-500 dark:text-stone-400">
            De {resumen.totalPedidos} pedidos registrados
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-sm font-medium">Mesas Disponibles</span>
            <Armchair className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-espresso dark:text-stone-100">
            {resumen.mesasDisponibles} / {resumen.totalMesas}
          </p>
          <p className="mt-1 text-xs tabular-nums text-stone-500 dark:text-stone-400">
            {resumen.mesasOcupadas} ocupadas actualmente
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-sm font-medium">Platos Activos</span>
            <UtensilsCrossed className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-espresso dark:text-stone-100">
            {resumen.platosDisponibles} / {resumen.totalPlatos}
          </p>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">Disponibles en la carta</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
            <span className="text-sm font-medium">Ventas Acumuladas</span>
            <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-espresso dark:text-stone-100">
            {formatCLP(resumen.ventasTotales)}
          </p>
          <p className="mt-1 text-xs tabular-nums text-stone-500 dark:text-stone-400">
            Ticket promedio: {formatCLP(resumen.ticketPromedio || 0)}
          </p>
        </Card>
      </div>

      <SalesCharts
        ventasPorCategoria={resumen.ventasPorCategoria}
        topPlatos={resumen.topPlatos}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <h2 className="mb-4 font-serif text-xl font-semibold text-espresso dark:text-stone-100">
            Estado de Comandas
          </h2>
          <div className="space-y-3">
            {Object.entries(resumen.pedidosPorEstado || {}).map(([estado, count]) => (
              <div
                key={estado}
                className="flex items-center justify-between rounded-lg bg-cream px-3 py-2 text-sm dark:bg-stone-800/70"
              >
                <span className="text-stone-700 dark:text-stone-300">
                  {ESTADO_PEDIDO_LABELS[estado] || estado}
                </span>
                <Badge tone={ESTADO_PEDIDO_TONES[estado] || "neutral"} className="tabular-nums">
                  {count}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
              Alertas de Stock Bajo
            </h2>
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          {resumen.ingredientesBajoStock.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Todos los ingredientes se encuentran sobre el stock mínimo.
            </p>
          ) : (
            <div className="space-y-3">
              {resumen.ingredientesBajoStock.map((ing) => (
                <div
                  key={ing.ingredienteID}
                  className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-sm dark:border-amber-800/60 dark:bg-amber-950/40"
                >
                  <div>
                    <p className="font-medium text-espresso dark:text-stone-100">{ing.nombre}</p>
                    <p className="text-xs text-stone-500 dark:text-stone-400">{ing.inventarioNombre}</p>
                  </div>
                  <Badge tone="danger">
                    {ing.cantidad} / mín {ing.stockMinimo} {ing.unidad}
                  </Badge>
                </div>
              ))}
            </div>
          )}
          {hasRole(["Administrador", "JefeCocina", "Chef"]) && (
            <Link
              to="/ingredientes"
              className="mt-4 inline-block text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Gestionar ingredientes
            </Link>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
              Turnos de Hoy
            </h2>
            <CalendarClock className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>
          {resumen.turnosHoy.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">No hay turnos programados para hoy.</p>
          ) : (
            <div className="space-y-3">
              {resumen.turnosHoy.map((turno) => (
                <div
                  key={turno.turnoID}
                  className="flex items-center justify-between rounded-lg bg-cream px-3 py-2 text-sm dark:bg-stone-800/70"
                >
                  <div>
                    <p className="font-medium text-espresso dark:text-stone-100">{turno.empleadoNombre}</p>
                    <p className="text-xs text-stone-500 dark:text-stone-400">{turno.rol}</p>
                  </div>
                  <span className="font-mono text-xs text-stone-700 dark:text-stone-300">
                    {turno.horaInicio} - {turno.horaFin}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
