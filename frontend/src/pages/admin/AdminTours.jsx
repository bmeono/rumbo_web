import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Check, X, MapPin, DollarSign, Users, Clock, Star } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const VEHICULOS = {
  auto: "🚗",
  minivan: "🚐",
  combi: "🚌",
  bus: "🚌",
};

export default function AdminTours() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pendiente");

  useEffect(() => {
    cargarTours();
  }, []);

  async function cargarTours() {
    try {
      const res = await api.get("/tours/?limite=100");
      setTours(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function validarTour(id, validar) {
    try {
      const tour = tours.find(t => t.id === id);
      await api.put(`/tours/${id}`, { ...tour, validado: validar });
      cargarTours();
    } catch (err) {
      alert("Error al actualizar");
    }
  }

  const filteredTours = tours.filter(t => {
    if (filter === "pendiente") return !t.validado;
    if (filter === "validados") return t.validado;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Tours de Agencia</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("pendiente")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === "pendiente" ? "bg-orange-500 text-white" : "bg-white text-gray-600 border"
            }`}
          >
            Pendientes ({tours.filter(t => !t.validado).length})
          </button>
          <button
            onClick={() => setFilter("validados")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === "validados" ? "bg-green-500 text-white" : "bg-white text-gray-600 border"
            }`}
          >
            Validados ({tours.filter(t => t.validado).length})
          </button>
          <button
            onClick={() => setFilter("todos")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === "todos" ? "bg-gray-500 text-white" : "bg-white text-gray-600 border"
            }`}
          >
            Todos ({tours.length})
          </button>
        </div>
      </div>

      {filteredTours.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700">No hay tours</h3>
          <p className="text-gray-500">
            {filter === "pendiente" ? "No hay tours pendientes de validación" : "No hay tours en esta categoría"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredTours.map(tour => (
            <div key={tour.id} className={`bg-white rounded-xl p-5 shadow-sm ${
              !tour.validado ? "border-l-4 border-yellow-400" : ""
            }`}>
              <div className="flex items-start gap-4">
                <div className="w-32 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {tour.foto_principal ? (
                    <img src={getImageUrl(tour.foto_principal)} alt={tour.titulo} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl text-gray-300">
                      🏔️
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg text-gray-900">{tour.titulo}</h3>
                        {!tour.validado && (
                          <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                            Pendiente
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mb-2">{tour.nombre_empresa || tour.agencia_nombre}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {tour.duracion_dias} día{tour.duracion_dias !== 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {tour.personas_minimas}-{tour.personas_maximas} pers.
                        </span>
                        <span className="flex items-center gap-1">
                          {VEHICULOS[tour.tipo_vehiculo]} {tour.tipo_vehiculo}
                        </span>
                        {tour.precio_unitario && (
                          <span className="flex items-center gap-1 font-semibold text-orange-500">
                            <DollarSign className="w-4 h-4" />
                            S/{tour.precio_unitario}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {!tour.validado && (
                        <>
                          <button
                            onClick={() => validarTour(tour.id, true)}
                            className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                            title="Validar"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => validarTour(tour.id, false)}
                            className="p-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200"
                            title="Rechazar"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {tour.descripcion_corta && (
                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">{tour.descripcion_corta}</p>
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
