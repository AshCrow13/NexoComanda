import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Moon,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sun,
  Utensils,
} from "lucide-react";
import { getPedidos, updatePedidoEstado } from "../services/pedido.service";
import { useToast } from "../components/ui/ToastContext";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";

const COLUMNS = [
  {
    key: "pendiente",
    title: "Pendientes",
    emptyText: "Sin comandas en espera",
    accentBorder: "border-t-amber-500",
    headerTone: "warning",
  },
  {
    key: "en_preparacion",
    title: "En preparación",
    emptyText: "Ningún plato en fuego",
    accentBorder: "border-t-sky-500",
    headerTone: "info",
  },
  {
    key: "listo",
    title: "Listos para retirar",
    emptyText: "Sin platos esperando retiro",
    accentBorder: "border-t-emerald-500",
    headerTone: "success",
  },
];

function formatElapsed(fecha, nowMs) {
  if (!fecha) return "Ahora";
  const parsed = Date.parse(fecha);
  if (Number.isNaN(parsed)) return "Ahora";
  const diffMin = Math.max(0, Math.floor((nowMs - parsed) / 60000));
  if (diffMin < 1) return "< 1 min";
  if (diffMin < 60) return `${diffMin} min`;
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return `${hours}h ${mins}m`;
}

function getUrgencyTone(fecha, estado, nowMs) {
  if (estado === "listo" || !fecha) return "success";
  const parsed = Date.parse(fecha);
  if (Number.isNaN(parsed)) return "neutral";
  const diffMin = Math.max(0, Math.floor((nowMs - parsed) / 60000));
  if (diffMin >= 25) return "danger";
  if (diffMin >= 15) return "warning";
  return "neutral";
}

export default function CocinaPage() {
  const { showToast } = useToast();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadOrders = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setRefreshing(true);
      try {
        const data = await getPedidos();
        setPedidos(data);
        setLastUpdated(new Date());
      } catch (err) {
        if (!silent) showToast(err.message, "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const intervalId = setInterval(() => {
      loadOrders({ silent: true });
    }, 10000);
    return () => clearInterval(intervalId);
  }, [autoRefresh, loadOrders]);

  useEffect(() => {
    const tickId = setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => clearInterval(tickId);
  }, []);

  const columnsData = useMemo(() => {
    const active = pedidos
      .filter((p) => ["pendiente", "en_preparacion", "listo"].includes(p.estado))
      .sort((a, b) => a.pedidoID - b.pedidoID);

    return {
      pendiente: active.filter((p) => p.estado === "pendiente"),
      en_preparacion: active.filter((p) => p.estado === "en_preparacion"),
      listo: active.filter((p) => p.estado === "listo"),
    };
  }, [pedidos]);

  const platosEnCola = useMemo(() => {
    return [...columnsData.pendiente, ...columnsData.en_preparacion].reduce(
      (sum, p) =>
        sum + (p.detalles || []).reduce((acc, d) => acc + Number(d.cantidad || 0), 0),
      0
    );
  }, [columnsData]);

  const handleTransition = async (pedidoID, nextEstado, feedbackMsg) => {
    setUpdatingId(pedidoID);
    try {
      await updatePedidoEstado(pedidoID, nextEstado);
      showToast(feedbackMsg);
      await loadOrders({ silent: true });
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <Spinner label="Cargando pantalla de cocina..." />;

  const lastUpdatedLabel = lastUpdated.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div
      data-testid="kds-board"
      data-theme={darkMode ? "dark" : "light"}
      className={`min-h-[80vh] transition-colors ${
        darkMode ? "bg-stone-950 text-stone-100" : "bg-cream text-espresso"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div
          className={`mb-6 flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-center lg:justify-between ${
            darkMode ? "border-stone-800" : "border-stone-200/80"
          }`}
        >
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <ChefHat className="h-5 w-5" />
              </div>
              <div>
                <h1
                  className={`font-serif text-3xl font-bold tracking-tight ${
                    darkMode ? "text-white" : "text-espresso"
                  }`}
                >
                  Pantalla de Cocina (KDS)
                </h1>
                <p
                  className={`text-xs ${
                    darkMode ? "text-stone-400" : "text-stone-600"
                  }`}
                >
                  Orden FIFO de comandas activas · Actualizado {lastUpdatedLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setDarkMode((prev) => !prev)}
              className={
                darkMode
                  ? "border-stone-700 bg-stone-900 text-stone-100 hover:bg-stone-800"
                  : ""
              }
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {darkMode ? "Modo claro" : "Modo oscuro"}
            </Button>

            <Button
              size="sm"
              variant="secondary"
              onClick={() => setAutoRefresh((prev) => !prev)}
              className={
                darkMode
                  ? "border-stone-700 bg-stone-900 text-stone-100 hover:bg-stone-800"
                  : ""
              }
            >
              {autoRefresh ? (
                <>
                  <Pause className="h-4 w-4 text-emerald-500" />
                  Auto 10s activo
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-amber-500" />
                  Auto en pausa
                </>
              )}
            </Button>

            <Button
              size="sm"
              onClick={() => loadOrders()}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              Actualizar
            </Button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Pendientes", value: columnsData.pendiente.length, icon: Clock },
            {
              label: "En preparación",
              value: columnsData.en_preparacion.length,
              icon: Flame,
            },
            {
              label: "Listos para retirar",
              value: columnsData.listo.length,
              icon: CheckCircle2,
            },
            { label: "Platos en cola", value: platosEnCola, icon: Utensils },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className={`flex items-center justify-between rounded-xl border p-4 ${
                  darkMode
                    ? "border-stone-800 bg-stone-900"
                    : "border-stone-200/80 bg-white shadow-sm"
                }`}
              >
                <div>
                  <p
                    className={`text-xs font-medium ${
                      darkMode ? "text-stone-400" : "text-stone-500"
                    }`}
                  >
                    {stat.label}
                  </p>
                  <p
                    className={`mt-1 text-2xl font-bold ${
                      darkMode ? "text-white" : "text-espresso"
                    }`}
                  >
                    {stat.value}
                  </p>
                </div>
                <Icon className="h-5 w-5 text-brand-500" />
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const tickets = columnsData[col.key] || [];
            return (
              <section
                key={col.key}
                aria-label={col.title}
                className={`flex flex-col rounded-2xl border p-4 ${
                  darkMode
                    ? "border-stone-800 bg-stone-900/70"
                    : "border-stone-200/80 bg-stone-100/70"
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2
                    className={`font-serif text-xl font-bold ${
                      darkMode ? "text-white" : "text-espresso"
                    }`}
                  >
                    {col.title}
                  </h2>
                  <Badge tone={col.headerTone}>{tickets.length}</Badge>
                </div>

                {tickets.length === 0 ? (
                  <div
                    className={`flex flex-1 items-center justify-center rounded-xl border border-dashed py-12 text-sm ${
                      darkMode
                        ? "border-stone-700 text-stone-500"
                        : "border-stone-300 text-stone-500"
                    }`}
                  >
                    {col.emptyText}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tickets.map((ticket) => {
                      const isBusy = updatingId === ticket.pedidoID;
                      const elapsed = formatElapsed(ticket.fecha, nowMs);
                      const urgency = getUrgencyTone(ticket.fecha, ticket.estado, nowMs);

                      return (
                        <article
                          key={ticket.pedidoID}
                          className={`rounded-xl border border-t-4 p-4 shadow-sm ${col.accentBorder} ${
                            darkMode
                              ? "border-stone-800 bg-stone-900"
                              : "border-stone-200 bg-white"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 border-b border-stone-200/50 pb-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">
                                Comanda #{ticket.pedidoID}
                              </p>
                              <h3
                                className={`font-serif text-lg font-bold ${
                                  darkMode ? "text-white" : "text-espresso"
                                }`}
                              >
                                {ticket.mesa?.nombre || "Sin mesa"}
                              </h3>
                              <p
                                className={`text-xs ${
                                  darkMode ? "text-stone-400" : "text-stone-500"
                                }`}
                              >
                                Mesero: {ticket.empleado?.nombre || "Staff"}
                              </p>
                            </div>
                            <Badge tone={urgency} className="gap-1">
                              <Clock className="h-3 w-3" />
                              {elapsed}
                            </Badge>
                          </div>

                          <ul className="mt-3 space-y-2">
                            {(ticket.detalles || []).map((det) => (
                              <li
                                key={det.detalleID}
                                className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm ${
                                  darkMode ? "bg-stone-800/80" : "bg-cream"
                                }`}
                              >
                                <span className="font-medium">
                                  <span className="mr-2 inline-flex h-5 min-w-5 items-center justify-center rounded bg-brand-600 px-1.5 text-xs font-bold text-white">
                                    {det.cantidad}x
                                  </span>
                                  {det.platoNombre}
                                </span>
                              </li>
                            ))}
                          </ul>

                          {ticket.notas && (
                            <div
                              className={`mt-3 rounded-lg border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-xs font-medium ${
                                darkMode ? "text-amber-300" : "text-amber-700"
                              }`}
                            >
                              Nota: {ticket.notas}
                            </div>
                          )}

                          <div className="mt-4 flex gap-2">
                            {ticket.estado === "pendiente" && (
                              <Button
                                className="w-full"
                                disabled={isBusy}
                                onClick={() =>
                                  handleTransition(
                                    ticket.pedidoID,
                                    "en_preparacion",
                                    `Comanda #${ticket.pedidoID} en preparación`
                                  )
                                }
                              >
                                <Flame className="h-4 w-4" />
                                Comenzar preparación
                              </Button>
                            )}

                            {ticket.estado === "en_preparacion" && (
                              <>
                                <Button
                                  variant="secondary"
                                  disabled={isBusy}
                                  title="Devolver a pendientes"
                                  aria-label={`Devolver comanda #${ticket.pedidoID}`}
                                  onClick={() =>
                                    handleTransition(
                                      ticket.pedidoID,
                                      "pendiente",
                                      `Comanda #${ticket.pedidoID} devuelta a pendientes`
                                    )
                                  }
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </Button>
                                <Button
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleTransition(
                                      ticket.pedidoID,
                                      "listo",
                                      `Comanda #${ticket.pedidoID} lista para retirar`
                                    )
                                  }
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                  Marcar listo
                                </Button>
                              </>
                            )}

                            {ticket.estado === "listo" && (
                              <Button
                                variant="secondary"
                                className="w-full"
                                disabled={isBusy}
                                onClick={() =>
                                  handleTransition(
                                    ticket.pedidoID,
                                    "entregado",
                                    `Comanda #${ticket.pedidoID} entregada a mesa`
                                  )
                                }
                              >
                                Marcar entregado
                              </Button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
