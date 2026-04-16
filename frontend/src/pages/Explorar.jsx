import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, X, MapPin, Calendar, Star, User, Heart, Share2, Clock, Wallet, Bus, Users } from "lucide-react";
import api from "../services/api";
import { getImageUrl } from "../utils/imageUtils";
import { ItineraryCardImage } from "../components/ui/ItineraryCardImage";
import { CategoryBadge } from "../components/ui/CategoryIcon";

const VEHICULOS_ICON = {
  auto: "🚗",
  minivan: "🚐",
  combi: "🚌",
  bus: "🚌",
};

export default function Explorar() {
  const [lugares, setLugares] = useState([]);
  const [itinerarios, setItinerarios] = useState([]);
  const [talleres, setTalleres] = useState([]);
  const [tours, setTours] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [departamentoId, setDepartamentoId] = useState("");
  const [tab, setTab] = useState("lugares");
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    api.get("/categorias/").then(res => setCategorias(res.data.data || []));
    api.get("/ubicaciones/departamentos").then(res => setDepartamentos(res.data.data || []));
  }, []);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        if (tab === "lugares") {
          const params = {};
          if (busqueda) params.q = busqueda;
          if (categoriaId) params.categoria_id = categoriaId;
          if (departamentoId) params.departamento_id = departamentoId;
          const res = await api.get("/lugares/", { params });
          setLugares(res.data.data || []);
          setItinerarios([]);
          setTalleres([]);
        } else if (tab === "itinerarios") {
          const res = await api.get("/itinerarios/", { params: { publico: 1 } });
          setItinerarios(res.data.data || []);
          setLugares([]);
          setTalleres([]);
        } else if (tab === "talleres") {
          const params = {};
          if (busqueda) params.q = busqueda;
          const res = await api.get("/talleres/", { params });
          setTalleres(res.data.data || []);
          setLugares([]);
          setItinerarios([]);
          setTours([]);
        } else if (tab === "tours") {
          const res = await api.get("/tours/?validado=1&limite=100");
          setTours(res.data.data || []);
          setLugares([]);
          setItinerarios([]);
          setTalleres([]);
        }
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [tab, busqueda, categoriaId, departamentoId]);

  const clearFilters = () => {
    setBusqueda("");
    setCategoriaId("");
    setDepartamentoId("");
  };

  const hasFilters = busqueda || categoriaId || departamentoId;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Explorar</h1>
              <p className="text-gray-500 text-sm">Descubre destinos increíbles en Perú</p>
            </div>
            
            {/* Search */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar lugares, itinerarios..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                />
              </div>
            </div>
          </div>

          {/* Tabs & Filters Row */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex gap-1 bg-gray-100 p-1 rounded-full">
              <button
                onClick={() => setTab("lugares")}
                className={`px-5 py-2 rounded-full font-medium text-sm transition-all ${
                  tab === "lugares"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Lugares
              </button>
              <button
                onClick={() => setTab("itinerarios")}
                className={`px-5 py-2 rounded-full font-medium text-sm transition-all ${
                  tab === "itinerarios"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Itinerarios
              </button>
              <button
                onClick={() => setTab("talleres")}
                className={`px-5 py-2 rounded-full font-medium text-sm transition-all ${
                  tab === "talleres"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Talleres
              </button>
              <button
                onClick={() => setTab("tours")}
                className={`px-5 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-2 ${
                  tab === "tours"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Bus className="w-4 h-4" />
                Tours
              </button>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                showFilters || hasFilters
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtros
              {hasFilters && (
                <span className="w-5 h-5 bg-white text-orange-500 rounded-full text-xs flex items-center justify-center font-bold">
                  {(busqueda ? 1 : 0) + (categoriaId ? 1 : 0) + (departamentoId ? 1 : 0)}
                </span>
              )}
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                    Departamento
                  </label>
                  <select
                    value={departamentoId}
                    onChange={(e) => setDepartamentoId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  >
                    <option value="">Todos</option>
                    {departamentos.map(d => (
                      <option key={d.id} value={d.id}>{d.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                    Categoría
                  </label>
                  <select
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  >
                    <option value="">Todas</option>
                    {categorias.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  {hasFilters && (
                    <button
                      onClick={clearFilters}
                      className="w-full px-4 py-2.5 text-sm text-orange-600 hover:text-orange-700 font-medium flex items-center justify-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Limpiar filtros
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-orange-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-orange-500 rounded-full animate-spin"></div>
            </div>
          </div>
        ) : tab === "lugares" ? (
          lugares.length === 0 ? (
            <EmptyState icon={<MapPin className="w-16 h-16" />} title="No hay lugares" subtitle="Prueba con otros filtros" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {lugares.map((lugar) => (
                <LugaresCard key={lugar.id} lugar={lugar} />
              ))}
            </div>
          )
        ) : tab === "itinerarios" ? (
          itinerarios.length === 0 ? (
            <EmptyState icon={<Calendar className="w-16 h-16" />} title="No hay itinerarios" subtitle="Sé el primero en crear uno" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {itinerarios.map((it) => (
                <ItinerarioCard key={it.id} itinerario={it} />
              ))}
            </div>
          )
        ) : tab === "tours" ? (
          tours.length === 0 ? (
            <EmptyState icon={<Bus className="w-16 h-16" />} title="No hay tours disponibles" subtitle="Los tours de agencias aparecerán aquí" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tours.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          )
        ) : (
          talleres.length === 0 ? (
            <EmptyState icon={<Star className="w-16 h-16" />} title="No hay talleres" subtitle="Sé el primero en crear uno" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {talleres.map((taller) => (
                <TallerCard key={taller.id} taller={taller} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

function LugaresCard({ lugar }) {
  const categorias = lugar.categorias || [];
  const categoriaColor = lugar.categoria_color || "#F97316";
  
  return (
    <Link to={`/lugares/${lugar.id}`} className="group">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group-hover:border-orange-200">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          {lugar.imagen_portada ? (
            <img 
              src={getImageUrl(lugar.imagen_portada)} 
              alt={lugar.nombre} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <MapPin className="w-12 h-12 text-white/50" />
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
            {lugar.destacado === 1 && (
              <span className="px-2 py-1 bg-yellow-400 text-yellow-900 rounded-full text-xs font-bold flex items-center gap-1">
                <Star className="w-3 h-3 fill-yellow-900" />
                Destacado
              </span>
            )}
            {/* Mostrar todas las categorías con iconos */}
            {categorias.slice(0, 3).map((cat, idx) => (
              <CategoryBadge 
                key={idx}
                nombre={cat.nombre}
                icono={cat.icono}
                color={cat.color}
                size="sm"
              />
            ))}
            {categorias.length > 3 && (
              <span className="px-2 py-1 bg-gray-800/70 text-white rounded-full text-xs font-medium">
                +{categorias.length - 3}
              </span>
            )}
          </div>
          
          {/* Actions */}
          <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition">
              <Heart className="w-4 h-4 text-gray-600 hover:text-orange-500" />
            </button>
            <button className="w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition">
              <Share2 className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-500 transition-colors line-clamp-1">
            {lugar.nombre}
          </h3>
          
          <div className="flex items-center gap-1 text-gray-500 text-sm mt-1">
            <MapPin className="w-4 h-4" />
            <span className="truncate">{lugar.distrito}, {lugar.provincia}</span>
          </div>
          
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="font-semibold text-sm">{lugar.calificacion_promedio?.toFixed(1) || "N/A"}</span>
              <span className="text-gray-400 text-xs">({lugar.total_resenas || 0})</span>
            </div>
            <span className="text-orange-500 text-sm font-medium group-hover:translate-x-1 transition-transform">
              Ver más →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function ItinerarioCard({ itinerario }) {
  return (
    <Link to={`/itinerarios/${itinerario.id}`} className="group">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group-hover:border-orange-200">
        {/* Image */}
        <div className="relative h-44 overflow-hidden">
          {(itinerario.imagenes_parada || itinerario.imagen_portada) ? (
            <ItineraryCardImage
              images={itinerario.imagenes_parada || itinerario.imagen_portada}
              alt={itinerario.titulo}
              className="w-full h-full group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <Calendar className="w-12 h-12 text-white/50" />
            </div>
          )}
          
          {/* Duration Badge */}
          <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-medium flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {itinerario.duracion_dias || "?"} días
          </div>
        </div>
        
        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-500 transition-colors line-clamp-2">
            {itinerario.titulo}
          </h3>
          
          <p className="text-gray-500 text-sm mt-2 line-clamp-2">
            {itinerario.descripcion}
          </p>
          
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1 text-gray-500 text-sm">
              <User className="w-4 h-4" />
              <span>{itinerario.autor_nombre || "Anónimo"}</span>
            </div>
            {itinerario.precio && (
              <span className="font-bold text-orange-500">S/{itinerario.precio}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function TallerCard({ taller }) {
  const images = [
    taller.imagen_portada,
    taller.imagen_adicional_1,
    taller.imagen_adicional_2,
  ].filter(Boolean);
  
  return (
    <Link to={`/talleres/${taller.id}`} className="group">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group-hover:border-orange-200">
        {/* Image */}
        <div className="relative h-44 overflow-hidden">
          {images[0] ? (
            <img 
              src={getImageUrl(images[0])} 
              alt={taller.nombre} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
              <Star className="w-12 h-12 text-white/50" />
            </div>
          )}
          
          {/* Type Badge */}
          {taller.tipo_taller && (
            <div className="absolute top-3 left-3 px-3 py-1 bg-purple-500/90 text-white rounded-full text-xs font-medium">
              {taller.tipo_taller}
            </div>
          )}
          
          {/* Photos count */}
          {images.length > 1 && (
            <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 text-white rounded-full text-xs font-medium flex items-center gap-1">
              <Star className="w-3 h-3" />
              {images.length} fotos
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-500 transition-colors line-clamp-2">
            {taller.nombre}
          </h3>
          
          <p className="text-gray-500 text-sm mt-2 line-clamp-2">
            {taller.descripcion}
          </p>
          
          <div className="flex items-center gap-2 text-gray-500 text-sm mt-2">
            <MapPin className="w-4 h-4" />
            <span className="truncate">
              {[taller.distrito_nombre, taller.provincia_nombre, taller.departamento_nombre].filter(Boolean).join(", ")}
            </span>
          </div>
          
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1 text-gray-500 text-sm">
              {taller.horario && (
                <>
                  <Clock className="w-4 h-4" />
                  <span className="truncate">{taller.horario}</span>
                </>
              )}
            </div>
            {taller.precio !== null && taller.precio !== undefined && (
              <div className="flex items-center gap-1 font-bold text-orange-500">
                {taller.precio > 0 ? (
                  <>
                    <Wallet className="w-4 h-4" />
                    S/ {taller.precio}
                  </>
                ) : (
                  <span className="text-green-500">Gratis</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function TourCard({ tour }) {
  return (
    <Link to={`/tours/${tour.id}`} className="group">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group-hover:border-orange-200">
        <div className="relative h-48 overflow-hidden">
          {tour.foto_principal ? (
            <img 
              src={getImageUrl(tour.foto_principal)} 
              alt={tour.titulo} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <Bus className="w-12 h-12 text-white/50" />
            </div>
          )}
          <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-medium flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {tour.duracion_dias} día{tour.duracion_dias !== 1 ? "s" : ""}
          </div>
          <div className="absolute top-3 right-3 px-2 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-medium">
            {VEHICULOS_ICON[tour.tipo_vehiculo]} {tour.tipo_vehiculo}
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-500 transition-colors line-clamp-2">
            {tour.titulo}
          </h3>
          <p className="text-sm text-orange-500 font-medium mt-1">
            {tour.nombre_empresa || tour.agencia_nombre}
          </p>
          <p className="text-gray-500 text-sm mt-2 line-clamp-2">
            {tour.descripcion_corta || tour.descripcion}
          </p>
          <div className="flex items-center gap-2 text-gray-500 text-sm mt-2">
            <Users className="w-4 h-4" />
            <span>{tour.personas_minimas}-{tour.personas_maximas} personas</span>
          </div>
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            {(tour.precio_unitario || tour.precio_grupo) && (
              <div className="flex items-center gap-1 font-bold text-orange-500">
                <span className="text-xl">
                  {tour.precio_unitario ? `S/${tour.precio_unitario}` : `S/${tour.precio_grupo}`}
                </span>
                <span className="text-sm font-normal text-gray-500">
                  {tour.precio_unitario ? "/pers." : "(grupo)"}
                </span>
                {tour.precio_grupo && (
                  <span className="text-xs font-normal text-green-600 ml-1">
                    G:S/{tour.precio_grupo}
                  </span>
                )}
              </div>
            )}
            <span className="text-orange-500 text-sm font-medium group-hover:translate-x-1 transition-transform">
              Solicitar →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function EmptyState({ icon, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
      <p className="text-gray-500 mt-1">{subtitle}</p>
    </div>
  );
}
