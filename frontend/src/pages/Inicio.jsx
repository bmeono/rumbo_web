// ============================================================
//  src/pages/Inicio.jsx
// ============================================================
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Palette, Map, Star, X, Calendar } from "lucide-react";
import api from "../services/api";
import Logo from "../components/ui/Logo";
import { getImageUrl } from "../utils/imageUtils";
import { ItineraryCardImage } from "../components/ui/ItineraryCardImage";
import FestivalCard from "../components/cards/FestivalCard";

export default function Inicio() {
  const [initialData, setInitialData] = useState({ lugares: [], talleres: [], itinerarios: [], festivales: [] });
  const [categorias, setCategorias] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [itRes, luRes, taRes, festRes, catRes] = await Promise.all([
          api.get("/itinerarios/?publico=1&limite=50"),
          api.get("/lugares/?limite=100"),
          api.get("/talleres/?limite=50"),
          api.get("/festivales/?limite=6"),
          api.get("/categorias/")
        ]);
        setInitialData({
          itinerarios: itRes.data.data || [],
          lugares: luRes.data.data || [],
          talleres: taRes.data.data || [],
          festivales: festRes.data.data || []
        });
        setCategorias(catRes.data.data || []);
      } catch (err) {
        console.error("Error cargando inicio:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setSearching(true);
        try {
          const res = await api.get(`/buscar/?q=${encodeURIComponent(searchQuery)}&limite=50`);
          const results = res.data.data || [];
          
          setSearchResults({
            lugares: results.filter(r => r.tipo === "lugar"),
            talleres: results.filter(r => r.tipo === "taller"),
            itinerarios: results.filter(r => r.tipo === "itinerario"),
            festivales: results.filter(r => r.tipo === "festival")
          });
        } catch (err) {
          console.error("Error en búsqueda:", err);
          setSearchResults(null);
        } finally {
          setSearching(false);
        }
      } else {
        setSearchResults(null);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  function clearSearch() {
    setSearchQuery("");
    setSearchResults(null);
  }

  const isSearching = searchQuery.trim().length >= 2;
  
  const displayData = searchResults || initialData;
  const lugares = displayData.lugares;
  const talleres = displayData.talleres;
  const itinerarios = displayData.itinerarios;
  const festivales = displayData.festivales || [];

  const totalResults = lugares.length + talleres.length + itinerarios.length + festivales.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Cargando experiencias...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[40vh] sm:min-h-[50vh] overflow-hidden flex flex-col bg-gradient-to-br from-orange-600 via-orange-500 to-orange-500">
        <img 
          src="https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=1600&h=900&fit=crop&q=80" 
          alt="Machu Picchu Peru"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/60" />
        
        <div className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 text-center py-6 sm:py-8">
          <div className="flex justify-center mb-3 sm:mb-4">
            <Logo size={48} className="sm:size-[60px]" />
          </div>
          
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-white mb-2 sm:mb-3 max-w-4xl">
            Descubre. <span className="text-orange-400">Comparte.</span> Viaja.
          </h1>
          <p className="text-white/80 text-sm sm:text-base md:text-lg max-w-2xl mb-4 sm:mb-6 px-2">
            La red social de viajeros del Perú. Explora destinos increíbles, 
            crea itinerarios personalizados y conecta con una comunidad apasionada.
          </p>
          
          {/* Search Bar */}
          <div className="w-full max-w-2xl sm:max-w-3xl px-2 sm:px-0">
            <div className="relative">
              <Search size={18} className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Busca lugares, talleres o experiencias..."
                className="w-full h-11 sm:h-12 pl-10 sm:pl-12 pr-10 sm:pr-12 rounded-xl bg-white/95 backdrop-blur-sm border-0 text-sm sm:text-base shadow-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {searchQuery && (
                <button 
                  onClick={clearSearch}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              )}
              {searching && (
                <div className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            {isSearching && (
              <p className="text-white/80 text-xs sm:text-sm mt-2">
                {searchResults ? `Mostrando ${totalResults} resultados para "${searchQuery}"` : `Buscando...`}
              </p>
            )}
          </div>
        </div>

        {/* Stats Bar */}
        <div className="relative bg-orange-500">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-4 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
            {[
              { icon: "📍", value: initialData.lugares.length, label: "Lugares" },
              { icon: "🗺️", value: initialData.itinerarios.length, label: "Itinerarios" },
              { icon: "👥", value: "500+", label: "Viajeros" },
              { icon: "🏷️", value: categorias.length, label: "Categorías" },
            ].map((stat, i) => (
              <div key={i} className="flex items-center justify-center sm:justify-start gap-2 text-white pl-2">
                <span className="text-lg sm:text-xl">{stat.icon}</span>
                <div className="text-left">
                  <p className="text-sm sm:text-lg font-bold leading-none">{stat.value}{typeof stat.value === "number" && "+"}</p>
                  <p className="text-xs text-white/70 mt-0.5 hidden sm:block">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-8 sm:py-12 space-y-10 sm:space-y-16">

        {/* Itinerarios Section */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 sm:mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Map size={20} className="text-orange-500 sm:size-6" />
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                  {isSearching ? `Itinerarios (${itinerarios.length})` : "Itinerarios Destacados"}
                </h2>
              </div>
              <p className="text-gray-500 text-xs sm:text-sm">
                {isSearching ? "Resultados de búsqueda" : "Crea tu próxima aventura"}
              </p>
            </div>
            {!isSearching && (
              <Link to="/explorar?tab=itinerarios" className="text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1 text-sm">
                Ver todos <span>→</span>
              </Link>
            )}
          </div>
          
          {itinerarios.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl">
              <Map size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No se encontraron itinerarios</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {itinerarios.slice(0, isSearching ? 12 : 3).map((it) => (
                <Link key={it.id} to={`/itinerarios/${it.id}`} className="card block">
                  <div className="h-44 bg-gradient-to-br from-orange-400 to-orange-600 relative overflow-hidden">
                    {(it.imagenes_parada || it.imagen_portada) ? (
                      <ItineraryCardImage
                        images={it.imagenes_parada || it.imagen_portada}
                        alt={it.titulo}
                        className="w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl text-white/50">
                        <Map size={40} />
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 px-2 py-1 rounded-full text-xs font-medium">
                      📅 {it.duracion_dias || "?"} días
                    </div>
                    {it.calificacion_promedio > 0 && (
                      <div className="absolute top-2 left-2 bg-white/90 rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
                        <Star size={12} className="fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{Number(it.calificacion_promedio).toFixed(1)}</span>
                        <span className="text-gray-500">({it.total_resenas || 0})</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-2">{it.titulo}</h3>
                    <p className="text-gray-500 text-sm mb-3 line-clamp-2">{it.descripcion}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">👤 {it.autor_nombre || "Anónimo"}</span>
                      {it.precio && <span className="font-bold text-orange-500">S/{it.precio}</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Lugares Section */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 sm:mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={20} className="text-blue-500 sm:size-6" />
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                  {isSearching ? `Lugares (${lugares.length})` : "Lugares Destacados"}
                </h2>
              </div>
              <p className="text-gray-500 text-xs sm:text-sm">
                {isSearching ? "Resultados de búsqueda" : "Los destinos más populares"}
              </p>
            </div>
            {!isSearching && (
              <Link to="/explorar" className="text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1 text-sm">
                Ver todos <span>→</span>
              </Link>
            )}
          </div>
          
          {lugares.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl">
              <MapPin size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No se encontraron lugares</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {lugares.slice(0, isSearching ? 20 : 8).map((lu) => (
                <Link key={lu.id} to={`/lugares/${lu.id}`} className="card block">
                  <div className="h-44 bg-gradient-to-br from-blue-400 to-indigo-600 relative overflow-hidden">
                    {lu.imagen_portada ? (
                      <img src={getImageUrl(lu.imagen_portada)} alt={lu.nombre} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl text-white/50">
                        <MapPin size={40} />
                      </div>
                    )}
                    {lu.destacado === 1 && !isSearching && (
                      <div className="absolute top-3 left-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold">
                        ⭐ Destacado
                      </div>
                    )}
                    {lu.calificacion_promedio > 0 && (
                      <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
                        <Star size={12} className="fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{Number(lu.calificacion_promedio).toFixed(1)}</span>
                        <span className="text-gray-500">({lu.total_resenas || 0})</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{lu.nombre}</h3>
                    <p className="text-gray-500 text-sm">{lu.distrito}, {lu.provincia}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Talleres Section */}
        {talleres.length > 0 && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 sm:mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Palette size={20} className="text-green-500 sm:size-6" />
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                    {isSearching ? `Talleres (${talleres.length})` : "Talleres y Experiencias"}
                  </h2>
                </div>
                <p className="text-gray-500 text-xs sm:text-sm">
                  {isSearching ? "Resultados de búsqueda" : "Actividades únicas en cada destino"}
                </p>
              </div>
              {!isSearching && (
                <Link to="/explorar?tab=talleres" className="text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1 text-sm">
                  Ver todos <span>→</span>
                </Link>
              )}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {talleres.slice(0, isSearching ? 12 : 4).map((ta) => (
                <Link key={ta.id} to={`/talleres/${ta.id}`} className="card block">
                  <div className="h-36 bg-gradient-to-br from-green-400 to-orange-600 relative overflow-hidden">
                    {ta.imagen_portada ? (
                      <img src={getImageUrl(ta.imagen_portada)} alt={ta.nombre} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-white/50">
                        <Palette size={40} />
                      </div>
                    )}
                    {ta.calificacion_promedio > 0 && (
                      <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
                        <Star size={12} className="fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{Number(ta.calificacion_promedio).toFixed(1)}</span>
                        <span className="text-gray-500">({ta.total_resenas || 0})</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-sm text-gray-900 mb-1 line-clamp-1">{ta.nombre}</h3>
                    <p className="text-xs text-gray-500 mb-1">📍 {ta.lugar_nombre || ta.departamento}</p>
                    <div className="flex items-center justify-between text-xs">
                      {ta.precio && <span className="font-bold text-green-600">S/{ta.precio}</span>}
                      {ta.duracion_horas && <span className="text-gray-400">⏱ {ta.duracion_horas}h</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Festivales Section */}
        {(festivales.length > 0 || (!isSearching && initialData.festivales.length > 0)) && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 sm:mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl sm:text-2xl">🎭</span>
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                    {isSearching ? `Festividades (${festivales.length})` : "Festividades"}
                  </h2>
                </div>
                <p className="text-gray-500 text-xs sm:text-sm">
                  {isSearching ? "Resultados de búsqueda" : "Las celebraciones más importantes del Perú"}
                </p>
              </div>
              {!isSearching && (
                <Link to="/festivales" className="text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1 text-sm">
                  Ver todos <span>→</span>
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(isSearching ? festivales : initialData.festivales).slice(0, isSearching ? 6 : 3).map((fest) => (
                <FestivalCard key={fest.id} festival={fest} />
              ))}
            </div>
          </section>
        )}

        {/* CTA Section */}
        {!isSearching && (
          <section className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-12 text-white text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 sm:mb-3">¿Listo para tu próxima aventura?</h2>
            <p className="text-white/80 mb-4 sm:mb-6 max-w-xl mx-auto text-sm sm:text-base">
              Crea itinerarios, comparte experiencias y descubre los mejores destinos del Perú.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <Link to="/mis-itinerarios" className="bg-white text-orange-500 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:bg-gray-100 transition text-sm sm:text-base">
                Crear Itinerario
              </Link>
              <Link to="/sugerencias" className="bg-white/20 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:bg-white/30 transition border border-white/30 text-sm sm:text-base">
                Sugerir Lugar
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
