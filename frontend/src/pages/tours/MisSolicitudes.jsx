// ============================================================
//  src/pages/tours/MisSolicitudes.jsx
// ============================================================
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Check, X, MapPin, Calendar, Users, MessageCircle } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

export default function MisSolicitudes() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  async function cargarSolicitudes() {
    try {
      console.log("[MisSolicitudes] Fetching...");
      const res = await api.get("/solicitudes-tour/mis-solicitudes");
      console.log("[MisSolicitudes] Response:", res.data);
      setSolicitudes(res.data.data || []);
    } catch (err) {
      console.error("[MisSolicitudes] Error:", err);
      console.error("[MisSolicitudes] Response data:", err.response?.data);
      setError(err.response?.data?.message || "Error al cargar solicitudes");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  const pendientes = solicitudes.filter(s => s.estado === "pendiente");
  const confirmadas = solicitudes.filter(s => s.estado === "confirmado");
  const canceladas = solicitudes.filter(s => s.estado === "cancelado");

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500 mb-4">
            <ArrowLeft className="w-5 h-5" />
            Volver
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Mis Solicitudes de Tours</h1>
          <p className="text-gray-500">Revisa el estado de tus solicitudes</p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Pendientes */}
        {pendientes.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-500" />
              Pendientes ({pendientes.length})
            </h2>
            <div className="space-y-3">
              {pendientes.map(sol => (
                <div key={sol.id} className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-orange-500">
                  <div className="flex items-start gap-4">
                    {sol.foto_principal ? (
                      <img src={getImageUrl(sol.foto_principal)} alt={sol.tour_titulo} className="w-16 h-16 rounded-lg object-cover" />
                    ) : (
                      <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center text-2xl">🏔️</div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{sol.tour_titulo}</h3>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(sol.fecha_preferida).toLocaleDateString("es-PE")}</span>
                        <span className="flex items-center gap-1"><Users className="w-4 h-4" />{sol.cantidad_personas} personas</span>
                      </div>
                      {sol.mensaje && (
                        <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">
                          <MessageCircle className="w-4 h-4 inline mr-1" />
                          {sol.mensaje}
                        </p>
                      )}
                    </div>
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full">Pendiente</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Confirmadas */}
        {confirmadas.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Check className="w-5 h-5 text-green-500" />
              Confirmadas ({confirmadas.length})
            </h2>
            <div className="space-y-3">
              {confirmadas.map(sol => (
                <div key={sol.id} className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-green-500">
                  <div className="flex items-start gap-4">
                    {sol.foto_principal ? (
                      <img src={getImageUrl(sol.foto_principal)} alt={sol.tour_titulo} className="w-16 h-16 rounded-lg object-cover" />
                    ) : (
                      <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center text-2xl">🏔️</div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">{sol.tour_titulo}</h3>
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Confirmado</span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(sol.fecha_preferida).toLocaleDateString("es-PE")}</span>
                        <span className="flex items-center gap-1"><Users className="w-4 h-4" />{sol.cantidad_personas} personas</span>
                      </div>
                      {sol.notas_agencia && (
                        <div className="mt-3 bg-green-50 p-3 rounded-lg">
                          <p className="text-xs text-green-600 font-medium">Respuesta de la agencia:</p>
                          <p className="text-sm text-gray-700 mt-1">{sol.notas_agencia}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Canceladas */}
        {canceladas.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <X className="w-5 h-5 text-orange-400" />
              Rechazadas ({canceladas.length})
            </h2>
            <div className="space-y-3">
              {canceladas.map(sol => (
                <div key={sol.id} className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-orange-300 opacity-75">
                  <div className="flex items-start gap-4">
                    {sol.foto_principal ? (
                      <img src={getImageUrl(sol.foto_principal)} alt={sol.tour_titulo} className="w-16 h-16 rounded-lg object-cover" />
                    ) : (
                      <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center text-2xl">🏔️</div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">{sol.tour_titulo}</h3>
                        <span className="px-2 py-1 bg-orange-100 text-orange-600 text-xs rounded-full">Rechazado</span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(sol.fecha_preferida).toLocaleDateString("es-PE")}</span>
                        <span className="flex items-center gap-1"><Users className="w-4 h-4" />{sol.cantidad_personas} personas</span>
                      </div>
                      {sol.notas_agencia && (
                        <div className="mt-3 bg-red-50 p-3 rounded-lg">
                          <p className="text-xs text-red-600 font-medium">Motivo del rechazo:</p>
                          <p className="text-sm text-gray-700 mt-1">{sol.notas_agencia}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {solicitudes.length === 0 && (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No tienes solicitudes</h3>
            <p className="text-gray-500 mb-6">Explora tours y solicita el que más te guste</p>
            <Link to="/tours" className="inline-flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-lg hover:bg-orange-600">
              Ver Tours Disponibles
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}