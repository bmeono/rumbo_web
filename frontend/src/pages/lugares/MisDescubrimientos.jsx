import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Lightbulb, MapPin, Clock, CheckCircle, XCircle, Loader } from "lucide-react";
import api from "../../services/api";

export default function MisDescubrimientos() {
  const [sugerencias, setSugerencias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/sugerencias/lugar")
      .then(res => setSugerencias(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const countByEstado = (estado) => sugerencias.filter(s => s.estado === estado).length;
  const pendientes = countByEstado("pendiente");
  const aprobadas = countByEstado("aprobado");
  const rechazadas = countByEstado("rechazado");

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Lightbulb className="w-8 h-8 text-orange-500" />
          <h1 className="text-2xl font-bold text-gray-900">Mis descubrimientos</h1>
        </div>
        <p className="text-gray-500">
          Lugares que has compartido con la comunidad
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-yellow-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{pendientes}</div>
          <div className="text-sm text-yellow-700">Pendientes</div>
        </div>
        <div className="bg-green-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{aprobadas}</div>
          <div className="text-sm text-green-700">Aprobados</div>
        </div>
        <div className="bg-orange-50 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">{rechazadas}</div>
          <div className="text-sm text-orange-700">Rechazados</div>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 text-orange-500 animate-spin" />
        </div>
      ) : sugerencias.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-2xl">
          <Lightbulb className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 mb-4">No has descubierto ningún lugar todavía</p>
          <Link
            to="/descubrir-lugar"
            className="inline-block px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
          >
            Descubrir un lugar
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sugerencias.map(sug => (
            <div
              key={sug.id}
              className="bg-white rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{sug.nombre}</h3>
                  {sug.direccion && (
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <MapPin size={14} />
                      {sug.direccion}
                    </p>
                  )}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
                  sug.estado === "pendiente" 
                    ? "bg-yellow-100 text-yellow-700"
                    : sug.estado === "aprobado"
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                }`}>
                  {sug.estado === "pendiente" && <Clock size={12} />}
                  {sug.estado === "aprobado" && <CheckCircle size={12} />}
                  {sug.estado === "rechazado" && <XCircle size={12} />}
                  {sug.estado}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                {sug.descripcion}
              </p>
              <p className="text-xs text-gray-400">
                Enviado el {new Date(sug.creado_en).toLocaleDateString("es-PE")}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Add new */}
      <div className="mt-6 text-center">
        <Link
          to="/descubrir-lugar"
          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
        >
          <Lightbulb size={18} />
          Descubrir otro lugar
        </Link>
      </div>
    </div>
  );
}
