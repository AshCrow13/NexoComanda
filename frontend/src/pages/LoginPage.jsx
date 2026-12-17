import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Flame, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastContext";
import { BRAND, DEMO_ACCOUNTS } from "../config/brand";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";

export default function LoginPage() {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const redirectTo = location.state?.from?.pathname || "/dashboard";
  const isDemoMode =
    import.meta.env.VITE_DEMO_MODE !== undefined
      ? import.meta.env.VITE_DEMO_MODE === "true"
      : import.meta.env.DEV;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      showToast(`Bienvenido, ${user.nombre}`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  };

  const handleDemoInstantLogin = async (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
    setSubmitting(true);
    try {
      const user = await login({ email: account.email, password: account.password });
      showToast(`Sesión demo iniciada como ${user.rol}`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={
        isDemoMode
          ? "mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12"
          : "mx-auto flex max-w-6xl justify-center px-4 py-12 sm:px-6"
      }
    >
      <div className={isDemoMode ? "lg:col-span-5" : "w-full max-w-md"}>
        <Card className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-espresso dark:text-stone-100">
                Portal del Equipo
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">{BRAND.name}</p>
            </div>
          </div>

          {user && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs text-espresso dark:border-brand-500/30 dark:bg-brand-950/40 dark:text-stone-200">
              <span>
                Sesión activa como <strong>{user.nombre}</strong> ({user.rol})
              </span>
              <Link
                to="/dashboard"
                className="font-semibold text-brand-700 underline hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
              >
                Ir al Panel
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
              >
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={`admin@${BRAND.emailDomain}`}
                  className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
              >
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              <KeyRound className="h-4 w-4" />
              {submitting ? "Ingresando..." : "Iniciar sesión"}
            </Button>
          </form>
        </Card>
      </div>

      {isDemoMode && (
        <div className="lg:col-span-7">
          <Card className="border-brand-200 bg-brand-50/50 p-6 sm:p-8 dark:border-brand-500/30 dark:bg-stone-900">
            <div className="mb-4 flex items-center gap-2 text-brand-700 dark:text-brand-400">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-serif text-2xl font-bold text-espresso dark:text-stone-100">
                Cuentas Demo por Rol (Portafolio)
              </h2>
            </div>
            <p className="mb-5 text-sm text-stone-600 dark:text-stone-400">
              Prueba el control de acceso basado en roles (RBAC) completando el formulario o
              entrando directamente con cualquiera de los perfiles precargados. Contraseña común:{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-espresso dark:bg-stone-800 dark:text-stone-100">
                Demo1234!
              </code>
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((account) => (
                <div
                  key={account.email}
                  className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-800/60"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-medium text-espresso dark:text-stone-100">{account.nombre}</span>
                      <Badge tone="brand">{account.rol}</Badge>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400">{account.email}</p>
                    <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                      {account.descripcion}
                    </p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                      onClick={() => handleDemoFill(account)}
                    >
                      Rellenar
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      disabled={submitting}
                      onClick={() => handleDemoInstantLogin(account)}
                    >
                      Entrar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
