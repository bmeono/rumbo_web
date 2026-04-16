// ============================================================
//  src/pages/tours/Tours.jsx
// ============================================================
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Users, Clock, DollarSign, Filter, Star, Lock, AlertTriangle, Check } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const VEHICULOS = {
  auto: { label: "Auto", icon: "🚗" },
  minivan: { label: "Minivan", icon: "🚐" },
  combi: { label: "Combi", icon: "🚌" },
  bus: { label: "Bus", icon: "🚌" },
};

const VEHICULOS_ICON = {
  auto: "🚗",
  minivan: "🚐",
  combi: "🚌",
  bus: "🚌",
};

export default function Tours() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterVehiculo, setFilterVehiculo] = useState("");
  const [precioMax, setPrecioMax] = useState("");

  useEffect(() => {
    cargarTours();
  }, []);

  async function cargarTours() {
    try {
      const res = await api.get("/tours/?validado=1&limite=100");
      setTours(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  const filteredTours = tours.filter(tour => {
    if (search && !tour.titulo?.toLowerCase().includes(search.toLowerCase()) &&
        !tour.descripcion_corta?.toLowerCase().includes(search.toLowerCase()) &&
        !tour.nombre_empresa?.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (filterVehiculo && tour.tipo_vehiculo !== filterVehiculo) {
      return false;
    }
    if (precioMax && tour.precio_unitario && tour.precio_unitario > parseFloat(precioMax)) {
      return false;
    }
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Tours de Agencias</h1>
          <p className="text-white/80">Encuentra tours organizados por agencias de viaje verificadas</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Search & Filters */}
        <div className="bg-white rounded-xl p-4 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar tours, agencias..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div className="flex gap-3">
              <select
                value={filterVehiculo}
                onChange={(e) => setFilterVehiculo(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Todos los vehículos</option>
                {Object.entries(VEHICULOS).map(([key, v]) => (
                  <option key={key} value={key}>{v.icon} {v.label}</option>
                ))}
              </select>
              <select
                value={precioMax}
                onChange={(e) => setPrecioMax(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Cualquier precio</option>
                <option value="50">Hasta S/50</option>
                <option value="100">Hasta S/100</option>
                <option value="200">Hasta S/200</option>
                <option value="500">Hasta S/500</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-500">
            {filteredTours.length} tour{filteredTours.length !== 1 ? "s" : ""} encontrado{filteredTours.length !== 1 ? "s" : ""}
          </p>
        </div>

        {filteredTours.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No hay tours disponibles</h3>
            <p className="text-gray-500">Intenta con otros filtros de búsqueda</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTours.map(tour => {
              const participantes = tour.participantes_actuales || 0;
              const esMinimo = tour.modalidad === "minimo";
              const minAlcanzado = esMinimo ? participantes >= (tour.minimo_participantes || 0) : true;
              
              return (
                <Link key={tour.id} to={`/tours/${tour.id}`} className={`card block ${tour.cerrado ? "opacity-60 pointer-events-none" : ""}`}>
                  <div className="h-48 bg-gradient-to-br from-orange-400 to-orange-600 relative overflow-hidden">
                    {tour.foto_principal ? (
                      <img src={getImageUrl(tour.foto_principal)} alt={tour.titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl text-white/50">
                        🏔️
                      </div>
                    )}
                    <div className="absolute top-3 left-3 bg-white/90 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {tour.duracion_dias} día{tour.duracion_dias !== 1 ? "s" : ""}
                    </div>
                    <div className="absolute top-3 right-3 bg-white/90 px-2 py-1 rounded-full text-sm">
                      {VEHICULOS_ICON[tour.tipo_vehiculo]} {tour.tipo_vehiculo}
                    </div>
                    {tour.cerrado && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="bg-white px-4 py-2 rounded-full flex items-center gap-2">
                          <Lock className="w-5 h-5 text-gray-600" />
                          <span className="font-medium text-gray-700">Tour cerrado</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-2">{tour.titulo}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-orange-500 font-medium">{tour.nombre_empresa || tour.agencia_nombre}</span>
                    </div>
                    <p className="text-gray-500 text-sm mb-3 line-clamp-2">{tour.descripcion_corta || tour.descripcion}</p>
                    
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Users className="w-4 h-4" />
                        {tour.personas_minimas}-{tour.personas_maximas} pers.
                      </div>
                      
                      {/* Indicador de modalidad */}
                      {esMinimo ? (
                        <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                          minAlcanzado ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {minAlcanzado ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <AlertTriangle className="w-3 h-3" />
                          )}
                          <span>{participantes}/{tour.minimo_participantes}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          <span>Libre</span>
                        </div>
                      )}
                    </div>

                    {(tour.precio_unitario || tour.precio_grupo) && (
                      <div className="flex items-center justify-between pt-3 border-t">
                        <div>
                          <span className="text-2xl font-bold text-orange-500">
                            {tour.precio_unitario ? `S/${tour.precio_unitario}` : tour.precio_grupo ? `S/${tour.precio_grupo}` : ""}
                          </span>
                          {tour.precio_grupo && (
                            <span className="text-sm text-gray-500 ml-2">
                              ({tour.precio_unitario ? `G:S/${tour.precio_grupo}` : "precio grupo"})
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-gray-500">{tour.precio_unitario ? "por persona" : ""}</span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
