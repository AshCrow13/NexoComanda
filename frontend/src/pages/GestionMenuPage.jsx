import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  createPlato,
  deletePlato,
  getPlatos,
  updatePlato,
} from "../services/plato.service";
import { getIngredientes } from "../services/ingrediente.service";
import { CATEGORIA_LABELS, formatCLP } from "../config/brand";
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
  descripcion: "",
  categoria: "plato_principal",
  precio: "",
  disponibilidad: true,
  ingredientes: [],
};

export default function GestionMenuPage() {
  const { showToast } = useToast();
  const [platos, setPlatos] = useState([]);
  const [ingredientes, setIngredientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("todas");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [platosData, ingData] = await Promise.all([getPlatos(), getIngredientes()]);
      setPlatos(platosData);
      setIngredientes(ingData);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (plato) => {
    setEditing(plato);
    setForm({
      nombre: plato.nombre,
      descripcion: plato.descripcion || "",
      categoria: plato.categoria,
      precio: plato.precio,
      disponibilidad: plato.disponibilidad,
      ingredientes: (plato.ingredientes || []).map((i) => ({
        ingredienteID: i.ingredienteID,
        cantidadNecesaria: i.cantidadNecesaria || 1,
      })),
    });
    setModalOpen(true);
  };

  const toggleIngrediente = (ingredienteID) => {
    setForm((prev) => {
      const exists = prev.ingredientes.some((i) => i.ingredienteID === ingredienteID);
      return {
        ...prev,
        ingredientes: exists
          ? prev.ingredientes.filter((i) => i.ingredienteID !== ingredienteID)
          : [...prev.ingredientes, { ingredienteID, cantidadNecesaria: 1 }],
      };
    });
  };

  const updateIngQty = (ingredienteID, cantidadNecesaria) => {
    setForm((prev) => ({
      ...prev,
      ingredientes: prev.ingredientes.map((i) =>
        i.ingredienteID === ingredienteID
          ? { ...i, cantidadNecesaria: Math.max(1, Number(cantidadNecesaria) || 1) }
          : i
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.ingredientes.length === 0) {
      showToast("Selecciona al menos un ingrediente", "error");
      return;
    }

    const payload = {
      ...form,
      precio: Number(form.precio),
    };

    try {
      if (editing) {
        await updatePlato(editing.platoID, payload);
        showToast("Plato actualizado");
      } else {
        await createPlato(payload);
        showToast("Plato creado");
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
      await deletePlato(deleteTarget.platoID);
      showToast("Plato eliminado");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const filteredPlatos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return platos.filter((plato) => {
      if (categoriaFiltro !== "todas" && plato.categoria !== categoriaFiltro) {
        return false;
      }
      if (!q) return true;
      const ingText = (plato.ingredientes || []).map((i) => i.nombre.toLowerCase()).join(" ");
      return (
        plato.nombre.toLowerCase().includes(q) ||
        (plato.descripcion || "").toLowerCase().includes(q) ||
        ingText.includes(q)
      );
    });
  }, [platos, search, categoriaFiltro]);

  if (loading) return <Spinner label="Cargando gestión de carta..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Gestión de Carta y Recetas"
        subtitle="Administra los platos, sus categorías, precios e ingredientes asociados."
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nuevo Plato
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoriaFiltro("todas")}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
              categoriaFiltro === "todas"
                ? "bg-brand-600 text-white shadow-sm"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
            }`}
          >
            Todas
          </button>
          {Object.entries(CATEGORIA_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategoriaFiltro(key)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                categoriaFiltro === key
                  ? "bg-brand-600 text-white shadow-sm"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar plato o ingrediente..."
            className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-600 dark:border-stone-800 dark:bg-stone-800/70 dark:text-stone-300">
              <tr>
                <th className="px-4 py-3">Plato</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Precio</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Ingredientes</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {filteredPlatos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-stone-500 dark:text-stone-400">
                    No se encontraron platos con ese criterio.
                  </td>
                </tr>
              ) : (
                filteredPlatos.map((plato) => (
                <tr key={plato.platoID} className="hover:bg-cream/60 dark:hover:bg-stone-800/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-espresso dark:text-stone-100">{plato.nombre}</p>
                    <p className="max-w-xs truncate text-xs text-stone-500 dark:text-stone-400">
                      {plato.descripcion}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="brand">
                      {CATEGORIA_LABELS[plato.categoria] || plato.categoria}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold text-espresso dark:text-stone-100">
                    {formatCLP(plato.precio)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={plato.disponibilidad ? "success" : "danger"}>
                      {plato.disponibilidad ? "Disponible" : "Agotado"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600 dark:text-stone-400">
                    {(plato.ingredientes || []).map((i) => i.nombre).join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(plato)}
                        aria-label="Editar plato"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteTarget(plato)}
                        aria-label="Eliminar plato"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar Plato" : "Nuevo Plato"}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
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
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Categoría</label>
              <select
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {Object.entries(CATEGORIA_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Descripción</label>
            <textarea
              rows={2}
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Precio (CLP)</label>
              <input
                type="number"
                min={100}
                required
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-300">
                <input
                  type="checkbox"
                  checked={form.disponibilidad}
                  onChange={(e) => setForm({ ...form, disponibilidad: e.target.checked })}
                  className="h-4 w-4 rounded border-stone-300 text-brand-600"
                />
                Disponible en carta
              </label>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-300">
              Ingredientes de la receta
            </label>
            <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-stone-200 p-3 dark:border-stone-800">
              {ingredientes.map((ing) => {
                const selected = form.ingredientes.find(
                  (i) => i.ingredienteID === ing.ingredienteID
                );
                return (
                  <div key={ing.ingredienteID} className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
                      <input
                        type="checkbox"
                        checked={Boolean(selected)}
                        onChange={() => toggleIngrediente(ing.ingredienteID)}
                        className="h-4 w-4 rounded border-stone-300 text-brand-600"
                      />
                      <span>{ing.nombre}</span>
                    </label>
                    {selected && (
                      <input
                        type="number"
                        min={1}
                        value={selected.cantidadNecesaria}
                        onChange={(e) => updateIngQty(ing.ingredienteID, e.target.value)}
                        className="w-20 rounded border border-stone-300 px-2 py-1 text-xs"
                        aria-label={`Cantidad de ${ing.nombre}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{editing ? "Guardar Cambios" : "Crear Plato"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Eliminar plato"
        message={`¿Eliminar "${deleteTarget?.nombre}" de la carta?`}
      />
    </div>
  );
}
