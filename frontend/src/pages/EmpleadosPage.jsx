import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import {
  createEmpleado,
  deleteEmpleado,
  getEmpleados,
  updateEmpleado,
} from "../services/empleado.service";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import ConfirmModal from "../components/ui/ConfirmModal";
import EmptyState from "../components/ui/EmptyState";
import Spinner from "../components/ui/Spinner";

const ROLES_LIST = ["Administrador", "JefeCocina", "Chef", "Mesero"];
const EMPTY_FORM = { nombre: "", contacto: "", email: "", password: "", rol: "Mesero" };

export default function EmpleadosPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [empleados, setEmpleados] = useState([]);
  const [rolFilter, setRolFilter] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const data = await getEmpleados();
      setEmpleados(data);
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
    if (rolFilter === "Todos") return empleados;
    return empleados.filter((e) => e.rol === rolFilter);
  }, [empleados, rolFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditing(emp);
    setForm({
      nombre: emp.nombre,
      contacto: emp.contacto || "",
      email: emp.email,
      password: "",
      rol: emp.rol,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await updateEmpleado(editing.empleadoID, payload);
        showToast("Empleado actualizado");
      } else {
        await createEmpleado(form);
        showToast("Empleado creado");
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
      await deleteEmpleado(deleteTarget.empleadoID);
      showToast("Empleado eliminado");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (loading) return <Spinner label="Cargando equipo..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Gestión de Equipo"
        subtitle="Administra cuentas del personal y sus roles dentro del restaurante."
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nuevo Empleado
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {["Todos", ...ROLES_LIST].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRolFilter(r)}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
              rolFilter === r
                ? "bg-brand-600 text-white shadow-sm"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Sin empleados en este rol"
          description="Prueba seleccionando otro filtro o registra un nuevo integrante del equipo."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-600 dark:border-stone-800 dark:bg-stone-800/70 dark:text-stone-300">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {filtered.map((emp) => (
                  <tr key={emp.empleadoID} className="hover:bg-cream/60 dark:hover:bg-stone-800/50">
                    <td className="px-4 py-3 font-medium text-espresso dark:text-stone-100">{emp.nombre}</td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-400">{emp.email}</td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-400">{emp.contacto || "—"}</td>
                    <td className="px-4 py-3">
                      <Badge tone="brand">{emp.rol}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(emp)}
                          aria-label={`Editar a ${emp.nombre}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {emp.empleadoID !== user?.empleadoID && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(emp)}
                            aria-label={`Eliminar a ${emp.nombre}`}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar Empleado" : "Nuevo Empleado"}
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
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Correo</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Contacto</label>
              <input
                type="text"
                value={form.contacto}
                onChange={(e) => setForm({ ...form, contacto: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Rol</label>
              <select
                value={form.rol}
                onChange={(e) => setForm({ ...form, rol: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {ROLES_LIST.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">
              {editing ? "Nueva contraseña (opcional)" : "Contraseña"}
            </label>
            <input
              type="password"
              required={!editing}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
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
        title="Eliminar empleado"
        message={`¿Deseas eliminar a "${deleteTarget?.nombre}"?`}
      />
    </div>
  );
}
