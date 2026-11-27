import { useCallback, useEffect, useState } from "react";
import { Armchair, Plus, Trash2, Users } from "lucide-react";
import {
  createMesa,
  deleteMesa,
  getMesas,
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
import Spinner from "../components/ui/Spinner";

const TONE_MAP = {
  disponible: "success",
  ocupada: "danger",
  reservada: "warning",
};

export default function MesasPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ nombre: "", capacidad: 4, estado: "disponible" });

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

  const handleEstadoChange = async (mesaID, estado) => {
    try {
      await updateMesaEstado(mesaID, estado);
      showToast(`Estado actualizado a ${ESTADO_MESA_LABELS[estado]}`);
      await loadMesas();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createMesa({ ...form, capacidad: Number(form.capacidad) });
      showToast("Mesa creada correctamente");
      setModalOpen(false);
      setForm({ nombre: "", capacidad: 4, estado: "disponible" });
      await loadMesas();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDelete = async (mesaID) => {
    try {
      await deleteMesa(mesaID);
      showToast("Mesa eliminada");
      await loadMesas();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (loading) return <Spinner label="Cargando mesas..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Gestión de Mesas"
        subtitle="Visualiza la ocupación del salón y actualiza la disponibilidad al instante."
        action={
          isAdmin && (
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Nueva Mesa
            </Button>
          )
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {mesas.map((mesa) => (
          <Card key={mesa.mesaID} className="p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
                  <Armchair className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-semibold text-espresso">
                    {mesa.nombre}
                  </h2>
                  <p className="flex items-center gap-1 text-xs text-stone-500">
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
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4">
                {["disponible", "ocupada", "reservada"].map((est) => (
                  <button
                    key={est}
                    type="button"
                    disabled={mesa.estado === est}
                    onClick={() => handleEstadoChange(mesa.mesaID, est)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      mesa.estado === est
                        ? "bg-espresso text-white"
                        : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    {ESTADO_MESA_LABELS[est]}
                  </button>
                ))}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDelete(mesa.mesaID)}
                    className="ml-auto rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    aria-label="Eliminar mesa"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nueva Mesa">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Nombre</label>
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
            <label className="mb-1 block text-sm font-medium text-stone-700">Capacidad</label>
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
            <Button type="submit">Crear Mesa</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
