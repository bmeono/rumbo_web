import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { toast } from "sonner";
import { getImageUrl } from "../../utils/imageUtils";

export default function AdminTalleres() {
  const [talleres, setTalleres] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [tab, setTab] = useState("todos");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTalleres();
  }, []);

  async function loadTalleres() {
    try {
      const [todosRes, pendRes] = await Promise.all([
        api.get("/talleres/?limite=100"),
        api.get("/talleres/pendientes").catch(() => ({ data: { data: [] } })),
      ]);
      setTalleres(todosRes.data.data || []);
      setPendientes(pendRes.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function validarTaller(id) {
    try {
      await api.post(`/talleres/${id}/validar`);
      toast.success("Taller validado");
      setPendientes((prev) => prev.filter((t) => t.id !== id));
      loadTalleres();
    } catch (err) {
      toast.error("Error al validar");
    }
  }

  async function rechazarTaller(id) {
    if (!confirm("¿Rechazar este taller?")) return;
    try {
      await api.post(`/talleres/${id}/rechazar`);
      toast.success("Taller rechazado");
      setPendientes((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      toast.error("Error al rechazar");
    }
  }

  async function eliminarTaller(id) {
    if (!confirm("¿Eliminar este taller?")) return;
    try {
      await api.delete(`/talleres/${id}`);
      toast.success("Taller eliminado");
      setTalleres((prev) => prev.filter((t) => t.id !== id));
      setPendientes((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      toast.error("Error al eliminar");
    }
  }

  const talleresMostrar = tab === "pendientes" ? pendientes : talleres;

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link to="/admin">
          <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Talleres</h1>
          <p className="text-sm text-gray-500">{talleres.length} talleres</p>
        </div>
        <Link
          to="/agregar-taller"
          className="px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("todos")}
          className={`px-4 py-2 rounded-xl font-medium transition ${
            tab === "todos"
              ? "bg-orange-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Todos ({talleres.length})
        </button>
        <button
          onClick={() => setTab("pendientes")}
          className={`px-4 py-2 rounded-xl font-medium transition flex items-center gap-2 ${
            tab === "pendientes"
              ? "bg-orange-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Pendientes
          {pendientes.length > 0 && (
            <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
              {pendientes.length}
            </span>
          )}
        </button>
      </div>

      {/* Grid */}
      {talleresMostrar.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
          <p>No hay talleres {tab === "pendientes" ? "pendientes" : ""}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {talleresMostrar.map((taller) => (
            <div key={taller.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="h-40 bg-gradient-to-br from-orange-400 to-orange-600 relative">
                {taller.imagen_portada && (
                  <img
                    src={getImageUrl(taller.imagen_portada)}
                    alt={taller.nombre}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute top-3 right-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      taller.validado
                        ? "bg-green-500 text-white"
                        : "bg-yellow-500 text-white"
                    }`}
                  >
                    {taller.validado ? "Validado" : "Pendiente"}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1">{taller.nombre}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                  {taller.descripcion}
                </p>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold text-orange-500">
                    S/{taller.precio}
                  </span>
                  <span className="text-sm text-gray-400">
                    {taller.duracion_horas}h
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/talleres/editar/${taller.id}`}
                    className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm text-center hover:bg-gray-200 transition"
                  >
                    Editar
                  </Link>
                  {tab === "pendientes" ? (
                    <>
                      <button
                        onClick={() => validarTaller(taller.id)}
                        className="flex-1 px-3 py-2 bg-green-500 text-white rounded-xl text-sm hover:bg-green-600 transition"
                      >
                        Aprobar
                      </button>
                      <button
                        onClick={() => rechazarTaller(taller.id)}
                        className="flex-1 px-3 py-2 bg-orange-500 text-white rounded-xl text-sm hover:bg-orange-600 transition"
                      >
                        Rechazar
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => eliminarTaller(taller.id)}
                      className="px-3 py-2 bg-orange-500 text-white rounded-xl text-sm hover:bg-orange-600 transition"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
