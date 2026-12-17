import { Link } from "react-router-dom";
import { Clock, Flame, Mail, MapPin, Phone } from "lucide-react";
import { BRAND } from "../../config/brand";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-800 bg-espresso text-stone-300 dark:bg-stone-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-white">
            <Flame className="h-5 w-5 text-brand-500" />
            <span className="font-serif text-xl font-bold">{BRAND.name}</span>
          </div>
          <p className="text-sm leading-relaxed text-stone-400">
            Plataforma full-stack para coordinar carta pública, mesas, comandas en cocina,
            recetas e inventario por roles.
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-serif text-base font-semibold text-white">Navegación</h3>
          <ul className="space-y-2 text-sm text-stone-400">
            <li>
              <Link to="/" className="transition hover:text-white">
                Inicio
              </Link>
            </li>
            <li>
              <Link to="/menu" className="transition hover:text-white">
                Nuestra Carta
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-white">
                Portal del Equipo
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-serif text-base font-semibold text-white">Contacto</h3>
          <ul className="space-y-2.5 text-sm text-stone-400">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
              <span>{BRAND.address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-brand-500" />
              <span>{BRAND.phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-brand-500" />
              <span>{BRAND.email}</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-serif text-base font-semibold text-white">Horarios</h3>
          <div className="flex items-start gap-2 text-sm text-stone-400">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            <div>
              <p>{BRAND.hours}</p>
              <p className="mt-1 text-xs text-stone-500">Lunes cerrado por preparación y reposición.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-800/90 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} {BRAND.name}. Proyecto Full-Stack de Gestión Gastronómica.
      </div>
    </footer>
  );
}
