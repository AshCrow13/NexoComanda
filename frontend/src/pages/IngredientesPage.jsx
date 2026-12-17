import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  createIngrediente,
  deleteIngrediente,
  getIngredientes,
  updateIngrediente,
} from "../services/ingrediente.service";
import { getInventarios } from "../services/inventario.service";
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
  cantidad: 0,
  porcion: 1,
  unidad: "unidades",
  stockMinimo: 5,
  inventarioID: "",
};

export default function IngredientesPage() {
  const { showToast } = useToast();
  const [ingredientes, setIngredientes] = useState([]);
  const [inventarios, setInventarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [ingData, invData] = await Promise.all([getIngredientes(), getInventarios()]);
      setIngredientes(ingData);
      setInventarios(invData);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ingredientes.filter((ing) => {
      if (onlyLowStock && !ing.bajoStock) return false;
      return ing.nombre.toLowerCase().includes(q);
    });
  }, [ingredientes, search, onlyLowStock]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (ing) => {
    setEditing(ing);
    setForm({
      nombre: ing.nombre,
      cantidad: ing.cantidad,
      porcion: ing.porcion,
      unidad: ing.unidad,
      stockMinimo: ing.stockMinimo,
      inventarioID: ing.inventarioID || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: form.nombre,
      cantidad: Number(form.cantidad),
      porcion: Number(form.porcion),
      unidad: form.unidad,
      stockMinimo: Number(form.stockMinimo),
      inventarioID: form.inventarioID ? Number(form.inventarioID) : null,
    };

    try {
      if (editing) {
        await updateIngrediente(editing.ingredienteID, payload);
        showToast("Ingrediente actualizado");
      } else {
        await createIngrediente(payload);
        showToast("Ingrediente creado");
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
      await deleteIngrediente(deleteTarget.ingredienteID);
      showToast("Ingrediente eliminado");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (loading) return <Spinner label="Cargando ingredientes..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Stock de Ingredientes"
        subtitle="Controla cantidades disponibles, stock mínimo y bodega asignada."
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nuevo Ingrediente
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => setOnlyLowStock((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
            onlyLowStock
              ? "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
              : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Solo stock bajo
        </button>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar ingrediente..."
            className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-600 dark:border-stone-800 dark:bg-stone-800/70 dark:text-stone-300">
              <tr>
                <th className="px-4 py-3">Ingrediente</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Mínimo</th>
                <th className="px-4 py-3">Inventario</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {filtered.map((ing) => (
                <tr key={ing.ingredienteID} className="hover:bg-cream/60 dark:hover:bg-stone-800/50">
                  <td className="px-4 py-3 font-medium text-espresso dark:text-stone-100">{ing.nombre}</td>
                  <td className="px-4 py-3">
                    {ing.cantidad} {ing.unidad}
                  </td>
                  <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                    {ing.stockMinimo} {ing.unidad}
                  </td>
                  <td className="px-4 py-3 text-stone-600 dark:text-stone-400">
                    {ing.inventario?.nombre || "Sin asignar"}
                  </td>
                  <td className="px-4 py-3">
                    {ing.bajoStock ? (
                      <Badge tone="danger" className="gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Stock bajo
                      </Badge>
                    ) : (
                      <Badge tone="success">Óptimo</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(ing)}
                        aria-label={`Editar ${ing.nombre}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteTarget(ing)}
                        aria-label={`Eliminar ${ing.nombre}`}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar Ingrediente" : "Nuevo Ingrediente"}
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
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Cantidad</label>
              <input
                type="number"
                min={0}
                required
                value={form.cantidad}
                onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Porción</label>
              <input
                type="number"
                min={1}
                required
                value={form.porcion}
                onChange={(e) => setForm({ ...form, porcion: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Mínimo</label>
              <input
                type="number"
                min={0}
                required
                value={form.stockMinimo}
                onChange={(e) => setForm({ ...form, stockMinimo: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Unidad</label>
              <input
                type="text"
                required
                value={form.unidad}
                onChange={(e) => setForm({ ...form, unidad: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Inventario</label>
            <select
              value={form.inventarioID}
              onChange={(e) => setForm({ ...form, inventarioID: e.target.value })}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Sin asignar</option>
              {inventarios.map((inv) => (
                <option key={inv.inventarioID} value={inv.inventarioID}>
                  {inv.nombre}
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
        title="Eliminar ingrediente"
        message={`¿Deseas eliminar "${deleteTarget?.nombre}"?`}
      />
    </div>
  );
}
