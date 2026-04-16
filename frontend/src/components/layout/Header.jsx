
// ============================================================
//  src/components/layout/Header.jsx
// ============================================================
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";
import { Menu } from "lucide-react";

export default function Header({ onMenuClick }) {
  const { usuario } = useAuth();

  if (usuario) {
    return (
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
        >
          <Menu className="w-6 h-6 text-gray-600" />
        </button>
        <div className="flex items-center gap-2 lg:hidden">
          <Logo size={28} />
          <span className="font-bold text-gray-800 text-sm">Rumbo</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex justify-between items-center">
      <div className="flex items-center gap-2">
        <Logo size={32} />
        <span className="font-bold text-gray-800 hidden sm:block">Rumbo</span>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/login"
          className="px-3 sm:px-4 py-2 text-sm font-medium text-gray-700 hover:text-orange-500 transition"
        >
          Iniciar Sesión
        </Link>
        <Link
          to="/registro"
          className="px-3 sm:px-4 py-2 text-sm font-medium bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
        >
          Regístrate
        </Link>
      </div>
    </div>
  );
}
