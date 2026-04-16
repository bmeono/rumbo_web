import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const ICONOS = {
  nuevo_lugar: "📍",
  resena: "⭐",
  itinerario: "🗺️",
  taller: "🎨",
  default: "🔔"
};

export default function Alertas() {
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/alertas/")
      .then(res => setAlertas(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function marcarLeida(id) {
    try {
      await api.put(`/alertas/${id}/leer`);
      setAlertas(prev => prev.map(a => a.id === id ? { ...a, leida: 1 } : a));
    } catch (err) {
      console.error(err);
    }
  }

  async function marcarTodasLeidas() {
    try {
      await api.put("/alertas/leer-todas");
      setAlertas(prev => prev.map(a => ({ ...a, leida: 1 })));
    } catch (err) {
      console.error(err);
    }
  }

  const sinLeer = alertas.filter(a => !a.leida).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notificaciones</h1>
          {sinLeer > 0 && (
            <p className="text-gray-500 text-sm">{sinLeer} sin leer</p>
          )}
        </div>
        {sinLeer > 0 && (
          <button
            onClick={marcarTodasLeidas}
            className="btn-secondary text-sm"
          >
            Marcar todas como leídas
          </button>
        )}
      </div>

      {alertas.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <p className="text-5xl mb-4">🔔</p>
          <p className="text-gray-500">No tienes notificaciones</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alertas.map(alerta => (
            <div
              key={alerta.id}
              onClick={() => !alerta.leida && marcarLeida(alerta.id)}
              className={`bg-white rounded-xl p-4 cursor-pointer transition-all ${
                !alerta.leida
                  ? "border-l-4 border-orange-500 shadow-sm"
                  : "border border-gray-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">
                  {ICONOS[alerta.tipo] || ICONOS.default}
                </div>
                <div className="flex-1">
                  <p className={`text-sm ${!alerta.leida ? "font-medium text-gray-900" : "text-gray-600"}`}>
                    {alerta.mensaje}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(alerta.creado_en).toLocaleDateString("es-PE", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
                {!alerta.leida && (
                  <span className="w-2 h-2 bg-orange-500 rounded-full mt-2"></span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
