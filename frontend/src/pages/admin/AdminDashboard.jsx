import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const statCards = [
  { key: "lugares", label: "Lugares", icon: "📍", color: "bg-blue-500/10 text-blue-600", link: "/admin/lugares" },
  { key: "talleres", label: "Talleres", icon: "🎨", color: "bg-purple-500/10 text-purple-600", link: "/admin/talleres" },
  { key: "categorias", label: "Categorías", icon: "🏷️", color: "bg-green-500/10 text-green-600", link: "/admin/categorias" },
  { key: "usuarios", label: "Usuarios", icon: "👥", color: "bg-orange-500/10 text-orange-600", link: "/admin/usuarios" },
  { key: "itinerarios", label: "Itinerarios", icon: "🗺️", color: "bg-pink-500/10 text-pink-600", link: "/admin/itinerarios" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [pendientes, setPendientes] = useState({ talleres: 0, sugerencias: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/lugares/?limite=1").catch(() => ({ data: { data: [] } })),
      api.get("/talleres/?limite=1").catch(() => ({ data: { data: [] } })),
      api.get("/categorias/").catch(() => ({ data: { data: [] } })),
      api.get("/usuarios/").catch(() => ({ data: { data: [] } })),
      api.get("/itinerarios/?limite=1").catch(() => ({ data: { data: [] } })),
      api.get("/talleres/pendientes").catch(() => ({ data: { data: [] } })),
      api.get("/sugerencias/lugar/pendientes").catch(() => ({ data: { data: [] } })),
    ]).then(([lug, tall, cats, usr, it, tp, sp]) => {
      setStats({
        lugares: lug.data.data.length,
        talleres: tall.data.data.length,
        categorias: cats.data.data?.length || 0,
        usuarios: usr.data.data?.length || 0,
        itinerarios: it.data.data?.length || 0,
      });
      setPendientes({
        talleres: tp.data.data?.length || 0,
        sugerencias: sp.data.data?.length || 0,
      });
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
        <p className="text-gray-500 mt-1">Gestiona todo el contenido de Rumbo</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {statCards.map((card) => (
              <Link key={card.key} to={card.link} className="group">
                <div className="p-6 bg-white rounded-2xl border border-gray-200 hover:shadow-lg transition-all hover:-translate-y-0.5">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                      <span className="text-2xl">{card.icon}</span>
                    </div>
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">{stats[card.key] || 0}</p>
                  <p className="text-sm text-gray-500 mt-1">{card.label}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Pendientes & Accesos Rápidos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-6 bg-white rounded-2xl border border-gray-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Pendientes de Revisión</h2>
              <div className="space-y-3">
                <Link
                  to="/admin/sugerencias"
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <span className="text-xl">💡</span>
                    </div>
                    <span className="font-medium">Sugerencias de Lugares</span>
                  </div>
                  {pendientes.sugerencias > 0 ? (
                    <span className="bg-blue-500 text-white text-sm px-3 py-1 rounded-full">
                      {pendientes.sugerencias}
                    </span>
                  ) : (
                    <span className="text-green-500 flex items-center gap-1 text-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Sin pendientes
                    </span>
                  )}
                </Link>
                <Link
                  to="/admin/talleres"
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                      <span className="text-xl">🎨</span>
                    </div>
                    <span className="font-medium">Talleres por Validar</span>
                  </div>
                  {pendientes.talleres > 0 ? (
                    <span className="bg-orange-500 text-white text-sm px-3 py-1 rounded-full">
                      {pendientes.talleres}
                    </span>
                  ) : (
                    <span className="text-green-500 flex items-center gap-1 text-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Sin pendientes
                    </span>
                  )}
                </Link>
              </div>
            </div>

            <Link
              to="/admin/ubigeos"
              className="p-6 bg-white rounded-2xl border border-gray-200 hover:shadow-lg transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <span className="text-xl">🗺️</span>
                </div>
                <div>
                  <h3 className="font-semibold">Gestión de Ubicaciones</h3>
                  <p className="text-sm text-gray-500">Departamentos, provincias y distritos</p>
                </div>
                <svg className="w-4 h-4 text-gray-400 ml-auto group-hover:text-orange-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
