import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Calendar, Globe, Star, ChevronLeft, ExternalLink } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const TIPOS = {
  cultural: { label: "Cultural", color: "bg-purple-100 text-purple-700", emoji: "🎭" },
  religious: { label: "Religioso", color: "bg-blue-100 text-blue-700", emoji: "⛪" },
  gastronomic: { label: "Gastronómico", color: "bg-orange-100 text-orange-700", emoji: "🍽️" },
  folkloric: { label: "Folklórico", color: "bg-green-100 text-green-700", emoji: "💃" },
};

export default function FestivalDetalle() {
  const { id } = useParams();
  const [festival, setFestival] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await api.get(`/festivales/${id}`);
        setFestival(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!festival) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="text-6xl">🎭</span>
          <h2 className="text-xl font-semibold text-gray-700 mt-4">Festival no encontrado</h2>
          <Link to="/festivales" className="text-orange-500 hover:text-orange-600 mt-4 inline-block">
            Volver a festividades
          </Link>
        </div>
      </div>
    );
  }

  const tipo = TIPOS[festival.tipo] || { label: festival.tipo, color: "bg-gray-100 text-gray-700", emoji: "🎉" };
  const mes = MESES[festival.mes - 1] || festival.mes;

  let fotosAdicionales = [];
  try {
    fotosAdicionales = festival.fotos_adicionales ? JSON.parse(festival.fotos_adicionales) : [];
  } catch (e) {
    fotosAdicionales = [];
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-4">
          <Link to="/festivales" className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500 transition">
            <ChevronLeft className="w-5 h-5" />
            Volver a festividades
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8">
        {/* Header Card */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm mb-8">
          <div className="relative h-[300px] lg:h-[400px] bg-gradient-to-br from-yellow-400 to-orange-500">
            {festival.foto_principal ? (
              <img 
                src={getImageUrl(festival.foto_principal)} 
                alt={festival.nombre}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl text-white/50">
                🎭
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${tipo.color}`}>
                  {tipo.emoji} {tipo.label}
                </span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">{festival.nombre}</h1>
              <div className="flex flex-wrap items-center gap-4 text-white/90">
                <div className="flex items-center gap-1">
                  <Calendar size={18} />
                  <span>{mes} {festival.anio || ""} · {festival.duracion_dias} día{festival.duracion_dias !== 1 ? "s" : ""}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin size={18} />
                  <span>{festival.distrito}, {festival.provincia}, {festival.departamento}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Descripción</h2>
              <p className="text-gray-600 leading-relaxed">{festival.descripcion}</p>
            </div>

            {/* Additional Photos */}
            {fotosAdicionales.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Galería de Fotos</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {fotosAdicionales.map((foto, index) => (
                    <div key={index} className="relative rounded-xl overflow-hidden h-48">
                      <img
                        src={getImageUrl(foto)}
                        alt={`Foto ${index + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Observaciones */}
            {festival.observaciones && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Información Adicional</h2>
                <p className="text-gray-600 leading-relaxed">{festival.observaciones}</p>
              </div>
            )}

            {/* Location Map */}
            {festival.latitud && festival.longitud && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Ubicación</h2>
                <div className="rounded-xl overflow-hidden h-[300px] bg-gray-100">
                  <iframe
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(festival.longitud) - 0.1},${parseFloat(festival.latitud) - 0.1},${parseFloat(festival.longitud) + 0.1},${parseFloat(festival.latitud) + 0.01}&layer=mapnik&marker=${festival.latitud},${festival.longitud}`}
                    className="w-full h-full border-0"
                    title="Ubicación del festival"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Info Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Información</h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Fecha</p>
                    <p className="text-gray-800 font-medium">{mes} {festival.anio || "2024"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-lg">📅</span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Duración</p>
                    <p className="text-gray-800 font-medium">{festival.duracion_dias} día{festival.duracion_dias !== 1 ? "s" : ""}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Ubicación</p>
                    <p className="text-gray-800 font-medium">{festival.distrito}</p>
                    <p className="text-gray-500 text-sm">{festival.provincia}, {festival.departamento}</p>
                  </div>
                </div>

                {festival.fuente && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Globe className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Fuente</p>
                      <a 
                        href={festival.fuente} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-orange-500 hover:text-orange-600 flex items-center gap-1"
                      >
                        Visitar fuente
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
