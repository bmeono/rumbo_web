import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { toast } from "sonner";
import { getImageUrl } from "../../utils/imageUtils";

export default function AdminLugares() {
  const [lugares, setLugares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadLugares();
  }, []);

  async function loadLugares() {
    try {
      const res = await api.get("/lugares/?limite=200");
      setLugares(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleActivo(id, activo) {
    try {
      await api.put(`/lugares/${id}`, { activo: activo ? 0 : 1 });
      toast.success(activo ? "Lugar desactivado" : "Lugar activado");
      setLugares((prev) => prev.map((l) => (l.id === id ? { ...l, activo: activo ? 0 : 1 } : l)));
    } catch (err) {
      toast.error("Error al actualizar");
    }
  }

  async function eliminarLugar(id) {
    if (!confirm("¿Eliminar este lugar?")) return;
    try {
      await api.delete(`/lugares/${id}`);
      toast.success("Lugar eliminado");
      setLugares((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      toast.error("Error al eliminar");
    }
  }

  const filteredLugares = lugares.filter((l) =>
    l.nombre?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Lugares</h1>
          <p className="text-sm text-gray-500">{lugares.length} lugares registrados</p>
        </div>
        <Link
          to="/agregar-lugar"
          className="px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo lugar
        </Link>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar lugares..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
        </div>
      ) : filteredLugares.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          <p>No hay lugares</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLugares.map((lugar) => (
            <div key={lugar.id} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-200 hover:border-gray-300 transition">
              {/* Image */}
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                {lugar.imagen_portada ? (
                  <img src={getImageUrl(lugar.imagen_portada)} alt={lugar.nombre} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Sin foto</div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 truncate">{lugar.nombre}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    lugar.activo ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                  }`}>
                    {lugar.activo ? "Activo" : "Inactivo"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {lugar.distrito}, {lugar.provincia} · {lugar.departamento}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <Link
                  to={`/lugares/editar/${lugar.id}`}
                  className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition"
                >
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </Link>
                <button
                  onClick={() => toggleActivo(lugar.id, lugar.activo)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                    lugar.activo ? "hover:bg-yellow-100" : "hover:bg-green-100"
                  }`}
                >
                  {lugar.activo ? (
                    <svg className="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                <button
                  onClick={() => eliminarLugar(lugar.id)}
                  className="w-10 h-10 rounded-full hover:bg-orange-50 flex items-center justify-center transition"
                >
                  <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
