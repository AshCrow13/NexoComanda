import { useCallback, useEffect, useMemo, useState } from "react";
import { Armchair, Pencil, Plus, Trash2, Users } from "lucide-react";
import {
  createMesa,
  deleteMesa,
  getMesas,
  updateMesa,
  updateMesaEstado,
} from "../services/mesa.service";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import { ESTADO_MESA_LABELS } from "../config/brand";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import ConfirmModal from "../components/ui/ConfirmModal";
import EmptyState from "../components/ui/EmptyState";
import Spinner from "../components/ui/Spinner";

const TONE_MAP = {
  disponible: "success",
  ocupada: "danger",
  reservada: "warning",
};

const EMPTY_FORM = { nombre: "", capacidad: 4, estado: "disponible" };

export default function MesasPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estadoFiltro, setEstadoFiltro] = useState("todas");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isAdmin = hasRole(["Administrador"]);
  const canToggleStatus = hasRole(["Administrador", "JefeCocina", "Mesero"]);

  const loadMesas = useCallback(async () => {
    try {
      const data = await getMesas();
      setMesas(data);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMesas();
  }, [loadMesas]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (mesa) => {
    setEditing(mesa);
    setForm({
      nombre: mesa.nombre,
      capacidad: mesa.capacidad,
      estado: mesa.estado,
    });
    setModalOpen(true);
  };

  const handleEstadoChange = async (mesaID, estado) => {
    try {
      await updateMesaEstado(mesaID, estado);
      showToast(`Estado actualizado a ${ESTADO_MESA_LABELS[estado]}`);
      await loadMesas();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, capacidad: Number(form.capacidad) };
    try {
      if (editing) {
        await updateMesa(editing.mesaID, payload);
        showToast("Mesa actualizada correctamente");
      } else {
        await createMesa(payload);
        showToast("Mesa creada correctamente");
      }
      setModalOpen(false);
      await loadMesas();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMesa(deleteTarget.mesaID);
      showToast("Mesa eliminada");
      setDeleteTarget(null);
      await loadMesas();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const filteredMesas = useMemo(() => {
    if (estadoFiltro === "todas") return mesas;
    return mesas.filter((mesa) => mesa.estado === estadoFiltro);
  }, [mesas, estadoFiltro]);

  if (loading) return <Spinner label="Cargando mesas..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Gestión de Mesas"
        subtitle="Visualiza la ocupación del salón y actualiza la disponibilidad al instante."
        action={
          isAdmin && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Nueva Mesa
            </Button>
          )
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {["todas", "disponible", "ocupada", "reservada"].map((est) => {
          const count =
            est === "todas" ? mesas.length : mesas.filter((m) => m.estado === est).length;
          return (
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
              {est === "todas" ? "Todas" : ESTADO_MESA_LABELS[est]} ({count})
            </button>
          );
        })}
      </div>

      {filteredMesas.length === 0 ? (
        <EmptyState
          icon={Armchair}
          title="No hay mesas en este estado"
          description="Prueba seleccionando otro filtro o crea una nueva mesa."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMesas.map((mesa) => (
            <Card key={mesa.mesaID} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                    <Armchair className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
                      {mesa.nombre}
                    </h2>
                    <p className="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
                      <Users className="h-3.5 w-3.5" />
                      Capacidad: {mesa.capacidad} personas
                    </p>
                  </div>
                </div>
                <Badge tone={TONE_MAP[mesa.estado] || "neutral"}>
                  {ESTADO_MESA_LABELS[mesa.estado] || mesa.estado}
                </Badge>
              </div>

              {canToggleStatus && (
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
                  {["disponible", "ocupada", "reservada"].map((est) => (
                    <button
                      key={est}
                      type="button"
                      disabled={mesa.estado === est}
                      onClick={() => handleEstadoChange(mesa.mesaID, est)}
                      className={`rounded-lg px-2.5 py-1 text-xs transition ${
                        mesa.estado === est
                          ? "border border-stone-300 bg-stone-100 font-semibold text-espresso dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
                          : "border border-stone-200 bg-white font-medium text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
                      }`}
                    >
                      {ESTADO_MESA_LABELS[est]}
                    </button>
                  ))}
                  {isAdmin && (
                    <div className="ml-auto inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(mesa)}
                        className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                        aria-label="Editar mesa"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(mesa)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60"
                        aria-label="Eliminar mesa"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar Mesa" : "Nueva Mesa"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Nombre</label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej: Mesa 7"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Capacidad</label>
            <input
              type="number"
              min={1}
              max={30}
              required
              value={form.capacidad}
              onChange={(e) => setForm({ ...form, capacidad: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{editing ? "Actualizar Mesa" : "Crear Mesa"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Eliminar mesa"
        message={`¿Deseas eliminar "${deleteTarget?.nombre}"?`}
      />
    </div>
  );
}
