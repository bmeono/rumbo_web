import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { toast } from "sonner";
import { ItineraryCardImage } from "../../components/ui/ItineraryCardImage";

export default function AdminItinerarios() {
  const [itinerarios, setItinerarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadItinerarios();
  }, []);

  async function loadItinerarios() {
    try {
      const res = await api.get("/itinerarios/?limite=200");
      setItinerarios(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleActivo(id, activo) {
    try {
      await api.put(`/itinerarios/${id}`, { activo: activo ? 0 : 1 });
      toast.success(activo ? "Itinerario desactivado" : "Itinerario activado");
      setItinerarios((prev) => prev.map((i) => (i.id === id ? { ...i, activo: activo ? 0 : 1 } : i)));
    } catch (err) {
      toast.error("Error al actualizar");
    }
  }

  async function eliminarItinerario(id) {
    if (!confirm("¿Eliminar este itinerario?")) return;
    try {
      await api.delete(`/itinerarios/${id}`);
      toast.success("Itinerario eliminado");
      setItinerarios((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      toast.error("Error al eliminar");
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8">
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
          <h1 className="text-2xl font-bold text-gray-900">Itinerarios</h1>
          <p className="text-sm text-gray-500">{itinerarios.length} itinerarios</p>
        </div>
        <Link
          to="/crear"
          className="px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo
        </Link>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
        </div>
      ) : itinerarios.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <p>No hay itinerarios</p>
        </div>
      ) : (
        <div className="space-y-3">
          {itinerarios.map((it) => (
            <div
              key={it.id}
              className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-200"
            >
              {/* Image */}
              <div className="w-24 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                {it.imagen_portada || it.imagenes_parada ? (
                  <ItineraryCardImage
                    images={it.imagenes_parada || it.imagen_portada}
                    alt={it.titulo}
                    className="w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Sin foto</div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 truncate">{it.titulo}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    it.activo ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                  }`}>
                    {it.activo ? "Activo" : "Inactivo"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 truncate">
                  Por: {it.autor_nombre || "Anónimo"} · {it.duracion_dias || "?"} días · {it.total_paradas || 0} paradas
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <Link
                  to={`/itinerarios/editar/${it.id}`}
                  className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition"
                >
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </Link>
                <button
                  onClick={() => toggleActivo(it.id, it.activo)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                    it.activo ? "hover:bg-yellow-100" : "hover:bg-green-100"
                  }`}
                >
                  {it.activo ? (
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
                  onClick={() => eliminarItinerario(it.id)}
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
