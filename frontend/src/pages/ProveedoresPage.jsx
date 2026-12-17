import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  createProveedor,
  deleteProveedor,
  getProveedores,
  updateProveedor,
} from "../services/proveedor.service";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import ConfirmModal from "../components/ui/ConfirmModal";
import Spinner from "../components/ui/Spinner";

const EMPTY_FORM = { nombre: "", contacto: "", direccion: "", email: "" };

export default function ProveedoresPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isAdmin = hasRole(["Administrador"]);

  const loadData = useCallback(async () => {
    try {
      const data = await getProveedores();
      setProveedores(data);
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

  const openEdit = (prov) => {
    setEditing(prov);
    setForm({
      nombre: prov.nombre,
      contacto: prov.contacto || "",
      direccion: prov.direccion || "",
      email: prov.email || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateProveedor(editing.proveedorID, form);
        showToast("Proveedor actualizado");
      } else {
        await createProveedor(form);
        showToast("Proveedor creado");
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
      await deleteProveedor(deleteTarget.proveedorID);
      showToast("Proveedor eliminado");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const filteredProveedores = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return proveedores;
    return proveedores.filter(
      (prov) =>
        prov.nombre.toLowerCase().includes(q) ||
        (prov.contacto || "").toLowerCase().includes(q) ||
        (prov.email || "").toLowerCase().includes(q) ||
        (prov.direccion || "").toLowerCase().includes(q)
    );
  }, [proveedores, search]);

  if (loading) return <Spinner label="Cargando proveedores..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Proveedores"
        subtitle="Directorio de proveedores de insumos y contacto directo."
        action={
          isAdmin && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Nuevo Proveedor
            </Button>
          )
        }
      />

      <div className="mb-4 flex justify-end">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar proveedor o contacto..."
            className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-600 dark:border-stone-800 dark:bg-stone-800/70 dark:text-stone-300">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3">Dirección</th>
                {isAdmin && <th className="px-4 py-3 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {filteredProveedores.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 5 : 4}
                    className="px-4 py-8 text-center text-sm text-stone-500 dark:text-stone-400"
                  >
                    No se encontraron proveedores que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filteredProveedores.map((prov) => (
                <tr key={prov.proveedorID} className="hover:bg-cream/60 dark:hover:bg-stone-800/50">
                  <td className="px-4 py-3 font-medium text-espresso dark:text-stone-100">{prov.nombre}</td>
                  <td className="px-4 py-3 text-stone-600 dark:text-stone-400">{prov.contacto || "—"}</td>
                  <td className="px-4 py-3 text-stone-600 dark:text-stone-400">{prov.email || "—"}</td>
                  <td className="px-4 py-3 text-stone-600 dark:text-stone-400">{prov.direccion || "—"}</td>
                  {isAdmin && (
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(prov)}
                          aria-label={`Editar ${prov.nombre}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(prov)}
                          aria-label={`Eliminar ${prov.nombre}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  )}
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
        title={editing ? "Editar Proveedor" : "Nuevo Proveedor"}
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
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Teléfono / Contacto</label>
            <input
              type="text"
              value={form.contacto}
              onChange={(e) => setForm({ ...form, contacto: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Correo</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Dirección</label>
            <input
              type="text"
              required
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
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
        title="Eliminar proveedor"
        message={`¿Deseas eliminar a "${deleteTarget?.nombre}"?`}
      />
    </div>
  );
}
