import { useNavigate } from "react-router-dom";
import { LogOut, Mail, Phone, Shield, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";

export default function PerfilPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader title="Mi Perfil" subtitle="Información de la sesión autenticada." />
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-espresso">{user?.nombre}</h2>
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

        <div className="mt-6 grid gap-4 border-t border-stone-100 pt-6 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2 text-stone-700">
            <Mail className="h-4 w-4 text-brand-600" />
            <span>{user?.email}</span>
          </div>
          <div className="flex items-center gap-2 text-stone-700">
            <Phone className="h-4 w-4 text-brand-600" />
            <span>{user?.contacto || "Sin contacto"}</span>
          </div>
          <div className="flex items-center gap-2 text-stone-700">
            <Shield className="h-4 w-4 text-brand-600" />
            <span>ID #{user?.empleadoID}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
