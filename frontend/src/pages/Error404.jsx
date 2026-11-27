import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

export default function Error404() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-6xl font-bold text-brand-600">404</p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-espresso">
        Página no encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm text-stone-600">
        La ruta que intentas abrir no existe o fue movida dentro de la aplicación.
      </p>
      <Link to="/" className="mt-6">
        <Button>Volver al Inicio</Button>
      </Link>
    </div>
  );
}
