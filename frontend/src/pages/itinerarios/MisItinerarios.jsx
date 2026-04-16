import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, MapPin, Heart, MessageCircle, Globe, Lock, Calendar, User, Plus } from "lucide-react";
import api from "../../services/api";
import { ItineraryCardImage } from "../../components/ui/ItineraryCardImage";

export default function MisItinerarios() {
  const [itinerarios, setItinerarios] = useState([]);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("mis");

  useEffect(() => {
    setLoading(true);
    if (tab === "mis") {
      api.get("/itinerarios/mis-itinerarios")
        .then(res => {
          setItinerarios(res.data.data || []);
          setTodos(res.data.data || []);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      api.get("/itinerarios/?limite=20")
        .then(res => {
          setTodos(res.data.data || []);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [tab]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" });
  };

  const formatFechaRango = (inicio, fin) => {
    if (!inicio || !fin) return null;
    const ini = new Date(inicio);
    const f = new Date(fin);
    return `${ini.toLocaleDateString("es-PE", { day: "numeric", month: "short" })} - ${f.toLocaleDateString("es-PE", { day: "numeric", month: "short" })}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Explorar</h1>
        
        {/* Tabs */}
        <div className="flex gap-6 border-b border-gray-200 mt-6">
          <button
            onClick={() => setTab("mis")}
            className={`pb-3 font-medium transition relative ${
              tab === "mis" ? "text-orange-500" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Mis Itinerarios
            {tab === "mis" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500" />
            )}
          </button>
          <button
            onClick={() => setTab("todos")}
            className={`pb-3 font-medium transition relative ${
              tab === "todos" ? "text-orange-500" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Más Populares
            {tab === "todos" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500" />
            )}
          </button>
        </div>
      </div>

      {/* List Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {tab === "mis" ? "Mis Itinerarios" : "Más Populares"}
        </h2>
        {tab === "mis" && (
          <Link
            to="/crear"
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition font-medium shadow-sm"
          >
            <Plus size={20} />
            Crear Itinerario
          </Link>
        )}
      </div>

      {/* Itineraries List */}
      {todos.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="text-5xl mb-4">🗺️</div>
          <p className="text-gray-500 mb-4">
            {tab === "mis" ? "No tienes itinerarios creados" : "No hay itinerarios disponibles"}
          </p>
          {tab === "mis" && (
            <Link to="/crear" className="text-orange-500 hover:text-orange-600 font-medium">
              Crea el primero →
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {todos.map((it) => (
            <Link
              key={it.id}
              to={`/itinerarios/${it.id}`}
              className="block bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-lg hover:border-gray-300 transition-all duration-200"
            >
              <div className="flex gap-5">
                {/* Image */}
                <div className="w-32 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                  {it.imagenes_parada || it.imagen_portada ? (
                    <ItineraryCardImage
                      images={it.imagenes_parada || it.imagen_portada}
                      alt={it.titulo}
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl">🗺️</div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  {/* Top row: Author and date */}
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <User size={14} />
                      <span className="font-medium text-gray-700">{it.autor_nombre || "Anónimo"}</span>
                    </div>
                    <div className="text-sm text-gray-400">
                      {formatFechaRango(it.fecha_inicio, it.fecha_fin) || formatDate(it.creado_en)}
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-1">
                    {it.titulo}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                    {it.descripcion}
                  </p>

                  {/* Meta tags */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1 text-xs bg-gray-100 px-3 py-1 rounded-full">
                      <Clock size={12} className="text-gray-500" />
                      {it.duracion_dias || "?"} días
                    </span>
                    <span className="flex items-center gap-1 text-xs bg-gray-100 px-3 py-1 rounded-full">
                      <MapPin size={12} className="text-gray-500" />
                      {it.total_paradas || 0} paradas
                    </span>
                    <span className="flex items-center gap-1 text-xs bg-gray-100 px-3 py-1 rounded-full">
                      <Heart size={12} className="text-gray-500" />
                      {it.total_likes || 0}
                    </span>
                    <span className="flex items-center gap-1 text-xs bg-gray-100 px-3 py-1 rounded-full">
                      <MessageCircle size={12} className="text-gray-500" />
                      0
                    </span>
                    <span className={`flex items-center gap-1 text-xs px-3 py-1 rounded-full ${
                      it.publico ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}>
                      {it.publico ? <Globe size={12} /> : <Lock size={12} />}
                      {it.publico ? "Público" : "Privado"}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
