import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createTurno,
  deleteTurno,
  getTurnos,
  updateTurno,
} from "../services/turno.service";
import { getEmpleadosDirectorio } from "../services/empleado.service";
import { getLocalDateString } from "../utils/date";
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

const EMPTY_FORM = {
  fecha: getLocalDateString(),
  horaInicio: "12:00",
  horaFin: "20:00",
  empleadoID: "",
};

export default function TurnosPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const [turnos, setTurnos] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [fechaFiltro, setFechaFiltro] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const canManage = hasRole(["Administrador", "JefeCocina"]);

  const loadData = useCallback(async () => {
    try {
      const turnosData = await getTurnos(fechaFiltro ? { fecha: fechaFiltro } : {});
      setTurnos(turnosData);
      if (canManage) {
        const empData = await getEmpleadosDirectorio();
        setEmpleados(empData);
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [fechaFiltro, canManage, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      fecha: fechaFiltro || getLocalDateString(),
    });
    setModalOpen(true);
  };

  const openEdit = (turno) => {
    setEditing(turno);
    setForm({
      fecha: turno.fecha,
      horaInicio: turno.horaInicio,
      horaFin: turno.horaFin,
      empleadoID: String(turno.empleadoID),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, empleadoID: Number(form.empleadoID) };
    try {
      if (editing) {
        await updateTurno(editing.turnoID, payload);
        showToast("Turno actualizado correctamente");
      } else {
        await createTurno(payload);
        showToast("Turno programado correctamente");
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
      await deleteTurno(deleteTarget.turnoID);
      showToast("Turno eliminado");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (loading) return <Spinner label="Cargando turnos..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Planificación de Turnos"
        subtitle="Consulta los horarios asignados por fecha y gestiona la cobertura de cocina y salón."
        action={
          canManage && (
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Asignar Turno
            </Button>
          )
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label htmlFor="filtro-fecha-turno" className="text-sm font-medium text-stone-700 dark:text-stone-300">
          Filtrar por fecha:
        </label>
        <input
          id="filtro-fecha-turno"
          type="date"
          value={fechaFiltro}
          onChange={(e) => setFechaFiltro(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
        />
        {fechaFiltro && (
          <Button size="sm" variant="ghost" onClick={() => setFechaFiltro("")}>
            Ver todos
          </Button>
        )}
      </div>

      {turnos.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No hay turnos programados"
          description={
            fechaFiltro
              ? "No se encontraron turnos para la fecha seleccionada."
              : "Aún no hay turnos registrados en el sistema."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {turnos.map((turno) => (
            <Card key={turno.turnoID} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-xl bg-brand-50 p-2 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-espresso dark:text-stone-100">
                      {turno.empleado?.nombre || `Empleado #${turno.empleadoID}`}
                    </h2>
                    <p className="text-xs text-stone-500 dark:text-stone-400">{turno.fecha}</p>
                  </div>
                </div>
                {turno.empleado?.rol && <Badge tone="brand">{turno.empleado.rol}</Badge>}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-sm dark:border-stone-800">
                <span className="font-mono font-medium text-espresso dark:text-stone-100">
                  {turno.horaInicio} — {turno.horaFin}
                </span>
                {canManage && (
                  <div className="inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(turno)}
                      className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                      aria-label="Editar turno"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(turno)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60"
                      aria-label="Eliminar turno"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar Turno" : "Asignar Turno"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Inicio</label>
              <input
                type="time"
                required
                value={form.horaInicio}
                onChange={(e) => setForm({ ...form, horaInicio: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Término</label>
              <input
                type="time"
                required
                value={form.horaFin}
                onChange={(e) => setForm({ ...form, horaFin: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">Empleado</label>
            <select
              required
              value={form.empleadoID}
              onChange={(e) => setForm({ ...form, empleadoID: e.target.value })}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Selecciona un empleado...</option>
              {empleados.map((emp) => (
                <option key={emp.empleadoID} value={emp.empleadoID}>
                  {emp.nombre} ({emp.rol})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">{editing ? "Actualizar Turno" : "Guardar Turno"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Eliminar turno"
        message={`¿Deseas eliminar el turno de "${deleteTarget?.empleado?.nombre || "este empleado"}" (${deleteTarget?.fecha})?`}
      />
    </div>
  );
}
