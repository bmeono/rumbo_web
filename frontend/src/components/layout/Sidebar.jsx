
// ============================================================
//  src/components/layout/Sidebar.jsx
// ============================================================
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";
import { X, Menu } from "lucide-react";

const MENU_BASE = [
  { path: "/",            label: "Inicio",          icon: "🏠" },
  { path: "/explorar",    label: "Explorar",        icon: "🔍" },
  { path: "/tours",       label: "Tours",           icon: "🚌" },
  { path: "/festivales",  label: "Festividades",    icon: "🎭" },
  { path: "/mapa",        label: "Mapa",            icon: "🗺️" },
  { path: "/perfil",      label: "Perfil",          icon: "👤" },
];

const MENU_USER = [
  { path: "/descubrir-lugar", label: "Descubriste un lugar?", icon: "💡" },
  { path: "/mis-descubrimientos", label: "Mis descubrimientos", icon: "📍" },
  { path: "/mis-itinerarios", label: "Mis Itinerarios", icon: "🗺️" },
  { path: "/mis-solicitudes", label: "Mis Solicitudes", icon: "📋" },
];

const MENU_AGENCIA = [
  { path: "/mi-agencia/tours", label: "Mis Tours", icon: "🚌" },
];

const MENU_ADMIN = [
  { path: "/nuevo-taller",    label: "Nuevo taller",    icon: "🎨" },
  { path: "/agregar-lugar",  label: "Agregar lugar",    icon: "📍" },
  { path: "/admin",          label: "Panel Admin",      icon: "⚙️" },
];

export default function Sidebar({ isOpen, onClose }) {
  const { usuario } = useAuth();
  const isAdmin = usuario?.rol === "admin";
  const isAgencia = usuario?.rol === "agencia";
  
  let menu = [...MENU_BASE, ...MENU_USER];
  if (isAgencia) {
    menu = [...MENU_BASE, ...MENU_AGENCIA, ...MENU_USER];
  }
  if (isAdmin) {
    menu = [...MENU_BASE, ...MENU_ADMIN];
  }

  return (
    <>
      {/* Overlay para móvil */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar - Drawer en móvil, Sidebar normal en desktop */}
      <aside className={`
        fixed lg:relative inset-y-0 left-0 z-50
        w-64 lg:w-56 flex-shrink-0 
        bg-white flex flex-col h-screen
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        lg:translate-x-0
        border-r
      `}>
        {/* Logo y botón cerrar */}
        <div className="px-4 sm:px-5 py-4 sm:py-5 flex items-center justify-between border-b">
          <div className="flex items-center gap-2 sm:gap-3">
            <Logo size={32} className="sm:size-9" />
            <div>
              <div className="font-bold text-gray-800 leading-none text-sm sm:text-base">Rumbo</div>
              <div className="text-xs text-gray-400 hidden sm:block">Red de Viajes</div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Menú */}
        <nav className="flex-1 px-2 sm:px-3 py-3 sm:py-4 space-y-1 overflow-y-auto">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-orange-500 text-white font-medium"
                    : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              <span className="text-base sm:text-lg flex-shrink-0">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Usuario */}
        {usuario && (
          <div className="px-3 sm:px-4 py-3 sm:py-4 border-t">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 text-sm font-bold overflow-hidden flex-shrink-0">
                {usuario.foto_perfil
                  ? <img src={usuario.foto_perfil} alt="" className="w-full h-full object-cover" />
                  : usuario.nombre?.charAt(0)?.toUpperCase() || "U"
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs sm:text-sm font-medium text-gray-700 truncate">{usuario.nombre}</div>
                <div className="text-xs text-gray-400 truncate hidden sm:block">{usuario.email}</div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
