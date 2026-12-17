import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOut, Mail, Phone, Save, Shield, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";

export default function PerfilPage() {
  const { user, logout, updateProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState(user?.nombre || "");
  const [contacto, setContacto] = useState(user?.contacto || "");
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setNombre(user.nombre || "");
      setContacto(user.contacto || "");
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (passwordNueva && passwordNueva !== confirmarPassword) {
      showToast("La nueva contraseña y su confirmación no coinciden", "error");
      return;
    }
    if (passwordNueva && !passwordActual) {
      showToast("Ingresa tu contraseña actual para cambiar la contraseña", "error");
      return;
    }

    const payload = {
      nombre: nombre.trim(),
      contacto: contacto.trim(),
    };
    if (passwordNueva) {
      payload.passwordActual = passwordActual;
      payload.passwordNueva = passwordNueva;
    }

    setSaving(true);
    try {
      await updateProfile(payload);
      setPasswordActual("");
      setPasswordNueva("");
      setConfirmarPassword("");
      showToast("Perfil actualizado correctamente");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <PageHeader title="Mi Perfil" subtitle="Información de la sesión y preferencias de cuenta." />
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-espresso dark:text-stone-100">{user?.nombre}</h2>
              <Badge tone="brand" className="mt-1">
                {user?.rol}
              </Badge>
            </div>
          </div>

          <Button variant="danger" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </Button>
        </div>

        <div className="mt-6 grid gap-4 border-t border-stone-100 pt-6 text-sm dark:border-stone-800 sm:grid-cols-3">
          <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
            <Mail className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <span>{user?.email}</span>
          </div>
          <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
            <Phone className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <span>{user?.contacto || "Sin contacto"}</span>
          </div>
          <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
            <Shield className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <span>ID #{user?.empleadoID}</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <h2 className="mb-1 font-serif text-xl font-semibold text-espresso dark:text-stone-100">
          Editar mis datos y contraseña
        </h2>
        <p className="mb-5 text-sm text-stone-500 dark:text-stone-400">
          Actualiza tu nombre visible, teléfono de contacto o cambia tu contraseña de acceso.
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="perfil-nombre"
                className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
              >
                Nombre completo
              </label>
              <input
                id="perfil-nombre"
                type="text"
                required
                minLength={2}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="perfil-contacto"
                className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
              >
                Teléfono / Contacto
              </label>
              <input
                id="perfil-contacto"
                type="text"
                value={contacto}
                onChange={(e) => setContacto(e.target.value)}
                placeholder="+56 9 0000 0000"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-stone-100 pt-4 dark:border-stone-800">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              <KeyRound className="h-3.5 w-3.5" />
              Cambio de contraseña (opcional)
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="perfil-pass-actual"
                  className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
                >
                  Contraseña actual
                </label>
                <input
                  id="perfil-pass-actual"
                  type="password"
                  minLength={6}
                  value={passwordActual}
                  onChange={(e) => setPasswordActual(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="perfil-pass-nueva"
                  className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
                >
                  Nueva contraseña
                </label>
                <input
                  id="perfil-pass-nueva"
                  type="password"
                  minLength={6}
                  value={passwordNueva}
                  onChange={(e) => setPasswordNueva(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="perfil-pass-confirm"
                  className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
                >
                  Confirmar nueva
                </label>
                <input
                  id="perfil-pass-confirm"
                  type="password"
                  minLength={6}
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
