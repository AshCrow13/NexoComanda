import { useCallback, useEffect, useMemo, useState } from "react";
import { Minus, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";
import { createPedido, deletePedido, getPedidos, updatePedidoEstado } from "../services/pedido.service";
import { getMesas, updateMesaEstado } from "../services/mesa.service";
import { getPlatos } from "../services/plato.service";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import { ESTADO_PEDIDO_LABELS, ESTADO_PEDIDO_TONES, formatCLP } from "../config/brand";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ui/ConfirmModal";
import Spinner from "../components/ui/Spinner";

const NEXT_STATUS = {
  pendiente: "en_preparacion",
  en_preparacion: "listo",
  listo: "entregado",
};

export default function PedidosPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const [pedidos, setPedidos] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [platos, setPlatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const [search, setSearch] = useState("");

  const [mesaID, setMesaID] = useState("");
  const [notas, setNotas] = useState("");
  const [carrito, setCarrito] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const canCreate = hasRole(["Administrador", "JefeCocina", "Mesero"]);
  const canDelete = hasRole(["Administrador"]);

  const loadData = useCallback(async () => {
    try {
      const [pedidosData, mesasData, platosData] = await Promise.all([
        getPedidos(),
        getMesas(),
        getPlatos({ disponibilidad: true }),
      ]);
      setPedidos(pedidosData);
      setMesas(mesasData);
      setPlatos(platosData);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addPlato = (plato) => {
    setCarrito((prev) => {
      const existing = prev.find((item) => item.platoID === plato.platoID);
      if (existing) {
        return prev.map((item) =>
          item.platoID === plato.platoID
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { ...plato, cantidad: 1 }];
    });
  };

  const changeQty = (platoID, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.platoID === platoID
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const totalEstimado = useMemo(
    () => carrito.reduce((sum, item) => sum + Number(item.precio) * item.cantidad, 0),
    [carrito]
  );

  const handleCreatePedido = async (e) => {
    e.preventDefault();
    if (!mesaID || carrito.length === 0) {
      showToast("Selecciona una mesa y al menos un plato", "error");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPedido({
        mesaID: Number(mesaID),
        notas,
        items: carrito.map((item) => ({
          platoID: item.platoID,
          cantidad: item.cantidad,
        })),
      });
      if (created?.alertasStockBajo?.length > 0) {
        const resumenAlertas = created.alertasStockBajo
          .map((a) => `${a.nombre} (${a.cantidad} ${a.unidad})`)
          .join(", ");
        showToast(`Comanda enviada · Stock bajo: ${resumenAlertas}`);
      } else {
        showToast("Comanda enviada a cocina");
      }
      setMesaID("");
      setNotas("");
      setCarrito([]);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceStatus = async (pedidoID, nuevoEstado) => {
    try {
      const updated = await updatePedidoEstado(pedidoID, nuevoEstado);
      if (updated?.stockRepuesto) {
        showToast(`Pedido #${pedidoID} cancelado y stock repuesto en inventario`);
      } else {
        showToast(`Pedido #${pedidoID} actualizado a ${ESTADO_PEDIDO_LABELS[nuevoEstado]}`);
      }
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleReleaseMesa = async (mesaID) => {
    try {
      await updateMesaEstado(mesaID, "disponible");
      showToast("Mesa liberada");
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePedido(deleteTarget.pedidoID);
      showToast("Pedido eliminado");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    const id = cancelTarget.pedidoID;
    setCancelTarget(null);
    await handleAdvanceStatus(id, "cancelado");
  };

  const mesasConPedidosActivos = useMemo(() => {
    const active = new Set();
    for (const p of pedidos) {
      if (p.mesaID && ["pendiente", "en_preparacion", "listo"].includes(p.estado)) {
        active.add(p.mesaID);
      }
    }
    return active;
  }, [pedidos]);

  const pedidosFiltrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pedidos.filter((p) => {
      const matchEstado = estadoFiltro === "todos" || p.estado === estadoFiltro;
      if (!matchEstado) return false;
      if (!q) return true;
      const mesaNombre = (p.mesa?.nombre || "").toLowerCase();
      const platosTexto = (p.detalles || [])
        .map((d) => (d.platoNombre || "").toLowerCase())
        .join(" ");
      return (
        `#${p.pedidoID}`.includes(q) ||
        String(p.pedidoID).includes(q) ||
        mesaNombre.includes(q) ||
        platosTexto.includes(q)
      );
    });
  }, [pedidos, estadoFiltro, search]);

  if (loading) return <Spinner label="Cargando pedidos..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Gestión de Pedidos y Comandas"
        subtitle="Crea pedidos multi-plato con cálculo en servidor y coordina el avance en cocina."
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {canCreate && (
          <div className="lg:col-span-5">
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
                  Nueva Comanda
                </h2>
              </div>

              <form onSubmit={handleCreatePedido} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">
                    Mesa
                  </label>
                  <select
                    value={mesaID}
                    onChange={(e) => setMesaID(e.target.value)}
                    required
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option value="">Selecciona una mesa...</option>
                    {mesas.map((m) => (
                      <option key={m.mesaID} value={m.mesaID}>
                        {m.nombre} ({m.capacidad} pers · {m.estado})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300">
                    Agregar Platos
                  </label>
                  <div className="grid max-h-52 gap-2 overflow-y-auto pr-1">
                    {platos.map((plato) => (
                      <button
                        key={plato.platoID}
                        type="button"
                        onClick={() => addPlato(plato)}
                        className="flex items-center justify-between rounded-lg border border-stone-200 bg-cream px-3 py-2 text-left text-sm transition hover:border-brand-400 hover:bg-brand-50 dark:border-stone-800 dark:bg-stone-800/60 dark:hover:border-brand-500 dark:hover:bg-brand-950/40"
                      >
                        <span className="font-medium text-espresso dark:text-stone-100">{plato.nombre}</span>
                        <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">
                          {formatCLP(plato.precio)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {carrito.length > 0 && (
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-800/60">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      Detalle seleccionado
                    </p>
                    <div className="space-y-2">
                      {carrito.map((item) => (
                        <div
                          key={item.platoID}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          <span className="flex-1 truncate font-medium text-espresso dark:text-stone-100">
                            {item.nombre}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => changeQty(item.platoID, -1)}
                              className="rounded border border-stone-300 bg-white p-1 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800"
                              aria-label="Disminuir cantidad"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold">
                              {item.cantidad}
                            </span>
                            <button
                              type="button"
                              onClick={() => changeQty(item.platoID, 1)}
                              className="rounded border border-stone-300 bg-white p-1 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800"
                              aria-label="Aumentar cantidad"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="w-20 text-right text-xs font-semibold tabular-nums text-stone-700 dark:text-stone-300">
                            {formatCLP(item.precio * item.cantidad)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-2 font-semibold text-espresso dark:border-stone-700 dark:text-stone-100">
                      <span>Total estimado</span>
                      <span className="tabular-nums text-brand-700 dark:text-brand-400">{formatCLP(totalEstimado)}</span>
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">
                    Notas para cocina (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej: Punto de cocción, sin sal, alergias..."
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Enviando..." : "Enviar Pedido a Cocina"}
                </Button>
              </form>
            </Card>
          </div>
        )}

        <div className={canCreate ? "lg:col-span-7" : "lg:col-span-12"}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {["todos", "pendiente", "en_preparacion", "listo", "entregado", "cancelado"].map(
                (est) => (
                  <button
                    key={est}
                    type="button"
                    onClick={() => setEstadoFiltro(est)}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                      estadoFiltro === est
                        ? "bg-brand-600 text-white shadow-sm"
                        : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
                    }`}
                  >
                    {est === "todos" ? "Todos" : ESTADO_PEDIDO_LABELS[est]}
                  </button>
                )
              )}
            </div>
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar #ID, mesa o plato..."
                className="w-full rounded-lg border border-stone-300 bg-white py-1.5 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            {pedidosFiltrados.length === 0 ? (
              <Card className="p-8 text-center text-sm text-stone-500 dark:text-stone-400">
                No hay pedidos que coincidan con el filtro seleccionado.
              </Card>
            ) : (
              pedidosFiltrados.map((pedido) => {
                const nextEstado = NEXT_STATUS[pedido.estado];
                return (
                  <Card key={pedido.pedidoID} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-3 dark:border-stone-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-lg font-semibold text-espresso dark:text-stone-100">
                            Pedido #{pedido.pedidoID} · {pedido.mesa?.nombre || "Sin mesa"}
                          </h3>
                          <Badge tone={ESTADO_PEDIDO_TONES[pedido.estado] || "neutral"}>
                            {ESTADO_PEDIDO_LABELS[pedido.estado] || pedido.estado}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                          Atendido por {pedido.empleado?.nombre || "Staff"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold tabular-nums text-brand-700 dark:text-brand-400">
                          {formatCLP(pedido.total)}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1 text-sm text-stone-700 dark:text-stone-300">
                      {(pedido.detalles || []).map((det) => (
                        <li key={det.detalleID} className="flex justify-between">
                          <span>
                            {det.cantidad}x {det.platoNombre}
                          </span>
                          <span className="tabular-nums text-stone-500 dark:text-stone-400">{formatCLP(det.subtotal)}</span>
                        </li>
                      ))}
                    </ul>

                    {pedido.notas && (
                      <p className="mt-3 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                        Nota: {pedido.notas}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                      {nextEstado && (
                        <Button
                          size="sm"
                          onClick={() => handleAdvanceStatus(pedido.pedidoID, nextEstado)}
                        >
                          Pasar a {ESTADO_PEDIDO_LABELS[nextEstado]}
                        </Button>
                      )}
                      {["pendiente", "en_preparacion", "listo"].includes(pedido.estado) && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setCancelTarget(pedido)}
                        >
                          Cancelar
                        </Button>
                      )}
                      {canCreate &&
                        ["entregado", "cancelado"].includes(pedido.estado) &&
                        pedido.mesa?.estado === "ocupada" &&
                        !mesasConPedidosActivos.has(pedido.mesaID) && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleReleaseMesa(pedido.mesaID)}
                          >
                            Liberar mesa
                          </Button>
                        )}
                      {canDelete && ["entregado", "cancelado"].includes(pedido.estado) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(pedido)}
                          aria-label="Eliminar pedido"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmCancel}
        title="Cancelar pedido"
        message={`¿Confirmas cancelar el Pedido #${cancelTarget?.pedidoID}? Se repondrá el stock de ingredientes en inventario.`}
        confirmLabel="Confirmar cancelación"
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Eliminar pedido"
        message={`¿Deseas eliminar permanentemente el Pedido #${deleteTarget?.pedidoID}?`}
      />
    </div>
  );
}
