import { Outlet } from "react-router-dom";
import { AuthProvider } from "../../context/AuthContext";
import { ThemeProvider } from "../../context/ThemeContext";
import { ToastProvider } from "../ui/ToastContext";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Root() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <div className="flex min-h-screen flex-col bg-cream text-espresso transition-colors dark:bg-stone-950 dark:text-stone-100">
            <Navbar />
            <main className="flex-1">
              <Outlet />
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
