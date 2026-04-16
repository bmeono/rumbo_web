import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Menu, X } from "lucide-react";

const ADMIN_MENU = [
  { path: "/admin", label: "Dashboard", icon: "📊", exact: true },
  { path: "/admin/lugares", label: "Lugares", icon: "📍" },
  { path: "/admin/categorias", label: "Categorías", icon: "🏷️" },
  { path: "/admin/ubigeos", label: "Ubicaciones", icon: "🗺️" },
  { path: "/admin/usuarios", label: "Usuarios", icon: "👥" },
  { path: "/admin/talleres", label: "Talleres", icon: "🎨" },
  { path: "/admin/sugerencias", label: "Sugerencias", icon: "💡" },
  { path: "/admin/festivales", label: "Festividades", icon: "🎭" },
  { path: "/admin/tours", label: "Tours Agencia", icon: "🚌" },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { usuario } = useAuth();

  return (
    <div className="flex h-full">
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar - Drawer on mobile */}
      <aside className={`
        fixed lg:relative inset-y-0 left-0 z-50
        w-64 flex-shrink-0 
        bg-gray-900 text-white flex flex-col h-screen
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        lg:translate-x-0
      `}>
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg">Administración</h2>
            <p className="text-xs text-gray-400">Panel de Control</p>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 hover:bg-gray-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ADMIN_MENU.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-orange-500 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <NavLink
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white"
          >
            <span>←</span> Volver al inicio
          </NavLink>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header with menu button */}
        <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="font-semibold text-gray-800">Administración</h1>
        </div>
        <div className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
