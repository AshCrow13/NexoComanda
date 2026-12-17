import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Boxes, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createInventario,
  deleteInventario,
  getInventarios,
  updateInventario,
} from "../services/inventario.service";
import { getProveedores } from "../services/proveedor.service";
import { updateIngrediente } from "../services/ingrediente.service";
import { getLocalDateString } from "../utils/date";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import ConfirmModal from "../components/ui/ConfirmModal";
import Spinner from "../components/ui/Spinner";

const EMPTY_FORM = {
  nombre: "",
  fecha: getLocalDateString(),
  estado: "activo",
  proveedorID: "",
};

export default function InventarioPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const [inventarios, setInventarios] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restockingId, setRestockingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const canManage = hasRole(["Administrador", "JefeCocina"]);

  const loadData = useCallback(async () => {
    try {
      const invData = await getInventarios();
      setInventarios(invData);
      if (canManage) {
        const provData = await getProveedores();
        setProveedores(provData);
      }
      if (invData.length > 0) {
        setSelected((prev) =>
          prev ? invData.find((i) => i.inventarioID === prev.inventarioID) || invData[0] : invData[0]
        );
      } else {
        setSelected(null);
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [canManage, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, fecha: getLocalDateString() });
    setModalOpen(true);
  };

  const openEdit = (inv) => {
    setEditing(inv);
    setForm({
      nombre: inv.nombre,
      fecha: inv.fecha,
      estado: inv.estado,
      proveedorID: inv.proveedorID || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      proveedorID: form.proveedorID ? Number(form.proveedorID) : null,
    };

    try {
      if (editing) {
        await updateInventario(editing.inventarioID, payload);
        showToast("Inventario actualizado");
      } else {
        await createInventario(payload);
        showToast("Inventario creado");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteInventario(deleteTarget.inventarioID);
      showToast("Inventario eliminado");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleQuickRestock = async (ing) => {
    setRestockingId(ing.ingredienteID);
    try {
      await updateIngrediente(ing.ingredienteID, { cantidad: ing.cantidad + 5 });
      showToast(`+5 ${ing.unidad} agregados a ${ing.nombre}`);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setRestockingId(null);
    }
  };

  if (loading) return <Spinner label="Cargando inventarios..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Bodegas e Inventario"
        subtitle="Organiza áreas de almacenamiento y consulta los insumos asociados a cada una."
        action={
          canManage && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Nuevo Inventario
            </Button>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {inventarios.map((inv) => {
            const isSelected = selected?.inventarioID === inv.inventarioID;
            return (
              <Card
                key={inv.inventarioID}
                className={`cursor-pointer p-5 transition ${
                  isSelected ? "ring-2 ring-brand-500" : "hover:border-brand-300"
                }`}
              >
                <div
                  className="flex items-start justify-between gap-4 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onClick={() => setSelected(inv)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(inv);
                    }
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                      <Boxes className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-espresso dark:text-stone-100">
                        {inv.nombre}
                      </h2>
                      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                        Proveedor: {inv.proveedor?.nombre || "No asignado"} · Fecha: {inv.fecha}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={inv.estado === "activo" ? "success" : "warning"}>
                      {inv.estado}
                    </Badge>
                    {canManage && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(inv);
                          }}
                          aria-label={`Editar ${inv.nombre}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(inv);
                          }}
                          aria-label={`Eliminar ${inv.nombre}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          <Card className="p-6">
            <h2 className="mb-3 font-serif text-xl font-semibold text-espresso dark:text-stone-100">
              {selected ? `Insumos en ${selected.nombre}` : "Selecciona un inventario"}
            </h2>
            {selected?.ingredientes?.length > 0 ? (
              <ul className="divide-y divide-stone-100 text-sm dark:divide-stone-800">
                {selected.ingredientes.map((ing) => (
                  <li key={ing.ingredienteID} className="flex items-center justify-between gap-2 py-2.5">
                    <span className="font-medium text-espresso dark:text-stone-100">{ing.nombre}</span>
                    <div className="flex items-center gap-2">
                      <Badge tone={ing.cantidad <= ing.stockMinimo ? "danger" : "neutral"}>
                        {ing.cantidad} {ing.unidad}
                      </Badge>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={restockingId === ing.ingredienteID}
                        onClick={() => handleQuickRestock(ing)}
                        title={`Sumar 5 ${ing.unidad}`}
                      >
                        +5
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-stone-500 dark:text-stone-400">
                No hay ingredientes asignados a este inventario.
              </p>
            )}
            <Link
              to="/ingredientes"
              className="mt-4 inline-block text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Gestionar ingredientes →
            </Link>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar Inventario" : "Nuevo Inventario"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Nombre</label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Fecha</label>
              <input
                type="date"
                required
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Estado</label>
              <select
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="activo">Activo</option>
                <option value="en_revision">En revisión</option>
                <option value="cerrado">Cerrado</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Proveedor</label>
            <select
              value={form.proveedorID}
              onChange={(e) => setForm({ ...form, proveedorID: e.target.value })}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Sin proveedor</option>
              {proveedores.map((p) => (
                <option key={p.proveedorID} value={p.proveedorID}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{editing ? "Actualizar" : "Crear"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Eliminar inventario"
        message={`¿Deseas eliminar el inventario "${deleteTarget?.nombre}"?`}
      />
    </div>
  );
}
