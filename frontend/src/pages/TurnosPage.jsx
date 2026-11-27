import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import { createTurno, deleteTurno, getTurnos } from "../services/turno.service";
import { getEmpleados } from "../services/empleado.service";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Spinner from "../components/ui/Spinner";

export default function TurnosPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const [turnos, setTurnos] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [fechaFiltro, setFechaFiltro] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    fecha: new Date().toISOString().slice(0, 10),
    horaInicio: "12:00",
    horaFin: "20:00",
    empleadoID: "",
  });

  const canManage = hasRole(["Administrador", "JefeCocina"]);
  const isAdmin = hasRole(["Administrador"]);

  const loadData = useCallback(async () => {
    try {
      const turnosData = await getTurnos(fechaFiltro ? { fecha: fechaFiltro } : {});
      setTurnos(turnosData);
      if (isAdmin) {
        const empData = await getEmpleados();
        setEmpleados(empData);
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [fechaFiltro, isAdmin, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createTurno({ ...form, empleadoID: Number(form.empleadoID) });
      showToast("Turno programado correctamente");
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTurno(id);
      showToast("Turno eliminado");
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
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Asignar Turno
            </Button>
          )
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-stone-700">Filtrar por fecha:</label>
        <input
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {turnos.map((turno) => (
          <Card key={turno.turnoID} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-brand-50 p-2 text-brand-600">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-espresso">
                    {turno.empleado?.nombre || `Empleado #${turno.empleadoID}`}
                  </h2>
                  <p className="text-xs text-stone-500">{turno.fecha}</p>
                </div>
              </div>
              {turno.empleado?.rol && <Badge tone="brand">{turno.empleado.rol}</Badge>}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-sm">
              <span className="font-mono font-medium text-espresso">
                {turno.horaInicio} — {turno.horaFin}
              </span>
              {canManage && (
                <button
                  type="button"
                  onClick={() => handleDelete(turno.turnoID)}
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  aria-label="Eliminar turno"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Asignar Turno">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Fecha</label>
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
              <label className="mb-1 block text-sm font-medium text-stone-700">Inicio</label>
              <input
                type="time"
                required
                value={form.horaInicio}
                onChange={(e) => setForm({ ...form, horaInicio: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Término</label>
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
            <label className="mb-1 block text-sm font-medium text-stone-700">Empleado</label>
            {empleados.length > 0 ? (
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
            ) : (
              <input
                type="number"
                min={1}
                required
                placeholder="ID de empleado"
                value={form.empleadoID}
                onChange={(e) => setForm({ ...form, empleadoID: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar Turno</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
