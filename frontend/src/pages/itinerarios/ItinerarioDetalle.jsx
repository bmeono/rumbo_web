import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, MapPin, Clock, Heart, Copy, Share2, ArrowLeft, User, ChevronRight, X, Phone, Globe, MapPinned } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";
import { ItineraryCardImage } from "../../components/ui/ItineraryCardImage";
import { RatingReviews } from "../../components/reviews/RatingReviews";
import { toast } from "sonner";

export default function ItinerarioDetalle() {
  const { id } = useParams();
  const [itinerario, setItinerario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [modalParada, setModalParada] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    api.get(`/itinerarios/${id}`)
      .then(res => {
        const it = res.data.data;
        setItinerario(it);
        setLikesCount(it.total_likes || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("es-PE", { day: "numeric", month: "numeric", year: "numeric" });
  }

  function getParadaDate(itinerario, dia) {
    if (!itinerario?.fecha_inicio) return "";
    const inicio = new Date(itinerario.fecha_inicio);
    inicio.setDate(inicio.getDate() + (dia - 1));
    return inicio.toLocaleDateString("es-PE", { day: "numeric", month: "numeric", year: "numeric" });
  }

  function handleLike() {
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);
    toast.success(liked ? "Like eliminado" : "¡Te gusta este itinerario!");
  }

  function handleDuplicate() {
    toast.info("Duplicando itinerario...");
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({
        title: itinerario.titulo,
        text: itinerary.descripcion,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Enlace copiado al portapapeles");
    }
  }

  async function handleVerDetalles(parada) {
    setModalParada({ ...parada, loading: true });
    setModalLoading(true);
    
    try {
      if (parada.taller_id) {
        const res = await api.get(`/talleres/${parada.taller_id}`);
        setModalParada({ 
          ...parada, 
          ...res.data.data, 
          loading: false, 
          tipo: 'taller',
          imagen_portada: res.data.data.imagen_portada || parada.taller_imagen,
          descripcion: res.data.data.descripcion || parada.taller_descripcion,
          instructor: res.data.data.instructor || parada.instructor,
          horario: res.data.data.horario || parada.horario,
          precio: res.data.data.precio || parada.taller_precio,
          direccion: res.data.data.direccion || parada.taller_direccion,
          telefono: res.data.data.contacto || parada.taller_contacto,
        });
      } else if (parada.lugar_id) {
        const res = await api.get(`/lugares/${parada.lugar_id}`);
        setModalParada({ 
          ...parada, 
          ...res.data.data, 
          loading: false, 
          tipo: 'lugar',
          imagen_portada: res.data.data.imagen_portada || parada.imagen_portada,
        });
      } else {
        setModalParada({ ...parada, loading: false });
      }
    } catch (err) {
      console.error("Error fetching details:", err);
      setModalParada({ ...parada, loading: false });
    } finally {
      setModalLoading(false);
    }
  }

  function closeModal() {
    setModalParada(null);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!itinerario) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 mb-4">Itinerario no encontrado</p>
        <Link to="/mis-itinerarios" className="text-orange-500 hover:text-orange-600">
          ← Volver a mis itinerarios
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <Link
        to="/mis-itinerarios"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition"
      >
        <ArrowLeft size={20} />
        Volver
      </Link>

      {/* Hero with image */}
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        {/* Text content */}
        <div className="flex-1">
          {/* 1. Header */}
          <div className="border-b border-gray-200 pb-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {itinerario.titulo}
            </h1>
            <p className="text-gray-600 text-lg mb-4">
              {itinerario.descripcion}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <User size={16} className="text-gray-400" />
              <span className="font-semibold text-gray-700">{itinerario.autor_nombre || "Anónimo"}</span>
              <span className="text-gray-400">·</span>
              <span className="text-gray-500">Creado el {formatDate(itinerario.creado_en)}</span>
            </div>
          </div>

          {/* 2. Meta data row */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full">
              <Calendar size={18} className="text-orange-500" />
              <span className="text-sm font-medium">
                {formatDate(itinerario.fecha_inicio)} - {formatDate(itinerario.fecha_fin)}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full">
              <MapPin size={18} className="text-orange-500" />
              <span className="text-sm font-medium">{itinerario.paradas?.length || 0} paradas</span>
            </div>
            <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full">
              <Heart size={18} className="text-orange-500" />
              <span className="text-sm font-medium">{likesCount} me gusta</span>
            </div>
          </div>

          {/* 3. Action buttons */}
          <div className="flex flex-wrap gap-3 mb-8">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full border transition ${
                liked 
                  ? "bg-orange-50 border-orange-300 text-orange-600" 
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Heart size={18} className={liked ? "fill-current" : ""} />
              <span className="font-medium">{liked ? "Te gusta" : "Me gusta"}</span>
            </button>
            <button
              onClick={handleDuplicate}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition"
            >
              <Copy size={18} />
              <span className="font-medium">Duplicar</span>
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition"
            >
              <Share2 size={18} />
              <span className="font-medium">Compartir</span>
            </button>
          </div>
        </div>

        {/* Hero Image */}
        <div className="w-full md:w-80 h-48 md:h-64 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-100">
          {itinerario.imagen_portada || itinerario.imagenes_parada ? (
            <ItineraryCardImage
              images={itinerario.imagenes_parada || itinerario.imagen_portada}
              alt={itinerario.titulo}
              className="w-full h-full"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
              <span className="text-6xl">🗺️</span>
            </div>
          )}
        </div>
      </div>

      {/* 4. Recorrido section */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recorrido</h2>
        
        {(!itinerario.paradas || itinerario.paradas.length === 0) ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl">
            <MapPin size={40} className="mx-auto mb-3 text-gray-300" />
            <p className="text-gray-500">No hay paradas en este itinerario</p>
          </div>
        ) : (
          <div className="space-y-4">
            {itinerario.paradas.map((parada, idx) => (
              <div 
                key={parada.id || idx}
                className="bg-gray-50 rounded-xl p-5 hover:bg-gray-100 transition"
              >
                <div className="flex gap-4">
                  {/* Number */}
                  <div className="flex-shrink-0 w-10 h-10 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                    {idx + 1}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        parada.taller_id ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {parada.taller_id ? 'Taller' : 'Lugar'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">
                      {parada.lugar_nombre || parada.taller_nombre}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3">
                      {parada.lugar_descripcion || parada.taller_descripcion || parada.descripcion || "Sin descripción"}
                    </p>

                    {/* Date & Time */}
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                      <Calendar size={14} />
                      <span>{getParadaDate(itinerario, parada.dia)} {parada.hora_llegada || ""}</span>
                    </div>

                    {/* Note (if any) */}
                    {parada.notas && (
                      <div className="flex items-center gap-2 text-sm text-orange-600 italic mb-3">
                        <span className="not-italic">Nota:</span>
                        <span>{parada.notas}</span>
                      </div>
                    )}

                    {/* Ver detalles button */}
                    <button
                      onClick={() => handleVerDetalles(parada)}
                      className="text-orange-500 hover:text-orange-600 font-medium text-sm flex items-center gap-1 transition"
                    >
                      Ver detalles
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price (if any) */}
      {itinerario.precio && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Precio total</span>
            <span className="text-2xl font-bold text-orange-500">S/{itinerario.precio}</span>
          </div>
        </div>
      )}

      {/* Reviews */}
      <div className="mt-8 bg-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Reseñas</h2>
        <RatingReviews type="itinerario" id={id} />
      </div>

      {/* Modal */}
      {modalParada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={closeModal}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {modalLoading || modalParada.loading ? (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto" />
                <p className="mt-4 text-gray-500">Cargando...</p>
              </div>
            ) : (
              <>
                {/* Modal Header with Image */}
                <div className="h-48 relative">
                  {modalParada.imagen_portada ? (
                    <img 
                      src={getImageUrl(modalParada.imagen_portada)} 
                      alt={modalParada.lugar_nombre || modalParada.taller_nombre} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                      <span className="text-6xl">{modalParada.tipo === 'taller' ? '🎨' : '📍'}</span>
                    </div>
                  )}
                  <button
                    onClick={closeModal}
                    className="absolute top-4 right-4 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      modalParada.tipo === 'taller' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {modalParada.tipo === 'taller' ? 'Taller' : 'Lugar'}
                    </span>
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {modalParada.lugar_nombre || modalParada.taller_nombre}
                  </h2>
                  
                  <p className="text-gray-600 mb-4">
                    {modalParada.descripcion || "Sin descripción"}
                  </p>

                  {/* Info grid */}
                  <div className="space-y-3">
                    {modalParada.direccion && (
                      <div className="flex items-center gap-3 text-sm">
                        <MapPinned size={18} className="text-gray-400" />
                        <span className="text-gray-600">{modalParada.direccion}</span>
                      </div>
                    )}
                    
                    {modalParada.telefono && (
                      <div className="flex items-center gap-3 text-sm">
                        <Phone size={18} className="text-gray-400" />
                        <span className="text-gray-600">{modalParada.telefono}</span>
                      </div>
                    )}
                    
                    {modalParada.sitio_web && (
                      <div className="flex items-center gap-3 text-sm">
                        <Globe size={18} className="text-gray-400" />
                        <a href={modalParada.sitio_web} target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline">
                          {modalParada.sitio_web}
                        </a>
                      </div>
                    )}
                    
                    {modalParada.horario && (
                      <div className="flex items-center gap-3 text-sm">
                        <Clock size={18} className="text-gray-400" />
                        <span className="text-gray-600">{modalParada.horario}</span>
                      </div>
                    )}
                    
                    {modalParada.precio && (
                      <div className="flex items-center gap-3 text-sm">
                        <span className="text-gray-400 font-bold">S/</span>
                        <span className="text-gray-900 font-semibold">{modalParada.precio}</span>
                      </div>
                    )}

                    {modalParada.instructor && (
                      <div className="flex items-center gap-3 text-sm">
                        <User size={18} className="text-gray-400" />
                        <span className="text-gray-600">Instructor: {modalParada.instructor}</span>
                      </div>
                    )}
                  </div>

                  {/* Itinerario specific info */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500 mb-2">En este itinerario:</p>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar size={14} className="text-gray-400" />
                      <span>Día {modalParada.dia} - {getParadaDate(itinerario, modalParada.dia)}</span>
                    </div>
                    {modalParada.hora_llegada && (
                      <div className="flex items-center gap-2 text-sm mt-1">
                        <Clock size={14} className="text-gray-400" />
                        <span>Llegada: {modalParada.hora_llegada}</span>
                      </div>
                    )}
                    {modalParada.notas && (
                      <div className="mt-2 text-sm text-orange-600 italic">
                        Nota: {modalParada.notas}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 mt-6">
                    {modalParada.lugar_id && (
                      <Link
                        to={`/lugares/${modalParada.lugar_id}`}
                        className="flex-1 px-4 py-2 bg-orange-500 text-white text-center rounded-xl hover:bg-orange-600 transition"
                      >
                        Ver lugar
                      </Link>
                    )}
                    {modalParada.taller_id && (
                      <Link
                        to={`/talleres/${modalParada.taller_id}`}
                        className="flex-1 px-4 py-2 bg-orange-500 text-white text-center rounded-xl hover:bg-orange-600 transition"
                      >
                        Ver taller
                      </Link>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
