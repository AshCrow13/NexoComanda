import { Outlet } from "react-router-dom";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../ui/ToastContext";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Root() {
  return (
    <ToastProvider>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-cream text-espresso">
          <Navbar />
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ToastProvider>
  );
}
