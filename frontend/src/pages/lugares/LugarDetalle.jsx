import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Clock, Phone, Globe, Star, Heart, Share2, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";
import { CategoryBadge } from "../../components/ui/CategoryIcon";
import { RatingReviews } from "../../components/reviews/RatingReviews";

export default function LugarDetalle() {
  const { id } = useParams();
  const [lugar, setLugar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const luRes = await api.get(`/lugares/${id}`);
        setLugar(luRes.data.data);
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

  if (!lugar) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Lugar no encontrado</h2>
          <Link to="/explorar" className="text-orange-500 hover:text-orange-600 mt-4 inline-block">
            Volver a explorar
          </Link>
        </div>
      </div>
    );
  }

  const allImages = [
    lugar.imagen_portada,
    lugar.imagen_adicional_1,
    lugar.imagen_adicional_2,
  ].filter(Boolean);

  const nextImage = () => setCurrentImage((prev) => (prev + 1) % allImages.length);
  const prevImage = () => setCurrentImage((prev) => (prev - 1 + allImages.length) % allImages.length);

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4">
          <Link to="/explorar" className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500 transition text-sm sm:text-base">
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Volver a explorar</span>
            <span className="sm:hidden">Volver</span>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        {/* Gallery */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm mb-6 sm:mb-8">
          <div className="relative h-64 sm:h-80 md:h-96 lg:h-[500px]">
            {allImages.length > 0 ? (
              <>
                <img 
                  src={getImageUrl(allImages[currentImage])} 
                  alt={lugar.nombre}
                  className="w-full h-full object-cover"
                />
                {allImages.length > 1 && (
                  <>
                    <button 
                      onClick={prevImage}
                      className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition shadow-lg"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
                    </button>
                    <button 
                      onClick={nextImage}
                      className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition shadow-lg"
                    >
                      <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
                    </button>
                    <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {allImages.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImage(idx)}
                          className={`w-2.5 h-2.5 rounded-full transition ${
                            idx === currentImage ? "bg-white" : "bg-white/50"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                <MapPin className="w-20 h-20 text-white/50" />
              </div>
            )}

            {/* Actions */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button className="w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition shadow-lg">
                <Heart className="w-5 h-5 text-gray-600 hover:text-orange-500" />
              </button>
              <button className="w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition shadow-lg">
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Categories */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">{lugar.nombre}</h1>
              
              {lugar.categorias?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {lugar.categorias.map((cat, idx) => (
                    <CategoryBadge key={idx} nombre={cat.nombre} icono={cat.icono} color={cat.color} />
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1 text-gray-500 mb-4">
                <MapPin className="w-5 h-5" />
                <span>{lugar.distrito}, {lugar.provincia}, {lugar.departamento}</span>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      className={`w-5 h-5 ${star <= Math.round(lugar.calificacion_promedio || 0) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`} 
                    />
                  ))}
                </div>
                <span className="font-semibold text-lg">{lugar.calificacion_promedio?.toFixed(1) || "N/A"}</span>
                <span className="text-gray-500">({lugar.total_resenas || 0} reseñas)</span>
              </div>

              {/* Description */}
              {lugar.descripcion && (
                <div className="pt-4">
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Descripción</h2>
                  <p className="text-gray-600 leading-relaxed">{lugar.descripcion}</p>
                </div>
              )}
            </div>

            {/* Location Map */}
            {lugar.latitud && lugar.longitud && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Ubicación</h2>
                <div className="rounded-xl overflow-hidden h-[300px] bg-gray-100">
                  <iframe
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(lugar.longitud) - 0.01},${parseFloat(lugar.latitud) - 0.01},${parseFloat(lugar.longitud) + 0.01},${parseFloat(lugar.latitud) + 0.01}&layer=mapnik&marker=${lugar.latitud},${lugar.longitud}`}
                    className="w-full h-full border-0"
                    title="Ubicación del lugar"
                  />
                </div>
                <div className="mt-3 flex items-center gap-1 text-sm text-gray-500">
                  <MapPin className="w-4 h-4" />
                  <span>Lat: {lugar.latitud}, Lon: {lugar.longitud}</span>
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
                {lugar.horario && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Horario</p>
                      <p className="text-gray-800 font-medium">{lugar.horario}</p>
                    </div>
                  </div>
                )}

                {lugar.telefono && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Teléfono</p>
                      <a href={`tel:${lugar.telefono}`} className="text-gray-800 font-medium hover:text-orange-500">
                        {lugar.telefono}
                      </a>
                    </div>
                  </div>
                )}

                {lugar.sitio_web && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Globe className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Sitio Web</p>
                      <a href={lugar.sitio_web} target="_blank" rel="noopener noreferrer" className="text-orange-500 font-medium hover:text-orange-600 break-all">
                        {lugar.sitio_web.replace(/^https?:\/\//, "")}
                      </a>
                    </div>
                  </div>
                )}

                {lugar.precio_aprox && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold text-yellow-600">S/</span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Precio Aprox.</p>
                      <p className="text-gray-800 font-medium">{lugar.precio_aprox}</p>
                    </div>
                  </div>
                )}
              </div>

              {lugar.direccion && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Dirección</p>
                  <p className="text-gray-800">{lugar.direccion}</p>
                </div>
              )}
            </div>

            {/* Additional Images */}
            {allImages.length > 1 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Galería</h3>
                <div className="grid grid-cols-3 gap-2">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImage(idx)}
                      className={`relative h-20 rounded-xl overflow-hidden border-2 transition ${
                        idx === currentImage ? "border-orange-500" : "border-transparent hover:border-gray-300"
                      }`}
                    >
                      <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Reseñas</h2>
              <RatingReviews type="lugar" id={id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
