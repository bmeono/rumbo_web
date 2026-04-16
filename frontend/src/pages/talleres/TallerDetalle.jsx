import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Clock, User, Phone, Wallet, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";
import { RatingReviews } from "../../components/reviews/RatingReviews";

export default function TallerDetalle() {
  const { id } = useParams();
  const [taller, setTaller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    api.get(`/talleres/${id}`)
      .then(res => setTaller(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center">Cargando...</div>;
  if (!taller) return <div className="p-8 text-center">Taller no encontrado</div>;

  const images = [
    taller.imagen_portada,
    taller.imagen_adicional_1,
    taller.imagen_adicional_2,
  ].filter(Boolean);

  const nextImage = () => setSelectedImage((prev) => (prev + 1) % images.length);
  const prevImage = () => setSelectedImage((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Link to="/explorar" className="text-orange-500 hover:text-orange-600 mb-4 inline-flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> Volver
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Galería principal */}
          <div className="lg:col-span-2 space-y-4">
            {/* Imagen principal */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="relative aspect-video bg-gray-100">
                {images.length > 0 ? (
                  <>
                    <img
                      src={getImageUrl(images[selectedImage])}
                      alt={taller.nombre}
                      className="w-full h-full object-cover"
                    />
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg"
                        >
                          <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button
                          onClick={nextImage}
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg"
                        >
                          <ChevronRight className="w-6 h-6" />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    Sin imagen
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="p-4 flex gap-2 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                        idx === selectedImage ? "border-orange-500" : "border-transparent hover:border-gray-300"
                      }`}
                    >
                      <img
                        src={getImageUrl(img)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info del taller */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="mb-4">
                {taller.tipo_taller && (
                  <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium mb-2">
                    {taller.tipo_taller}
                  </span>
                )}
                <h1 className="text-3xl font-bold text-gray-900">{taller.nombre}</h1>
              </div>
              
              <p className="text-gray-600 leading-relaxed mb-6">{taller.descripcion}</p>

              {/* Detalles */}
              <div className="grid grid-cols-2 gap-4">
                {taller.instructor && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Instructor</p>
                      <p className="font-medium text-gray-900">{taller.instructor}</p>
                    </div>
                  </div>
                )}
                {taller.precio !== null && taller.precio !== undefined && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Wallet className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Precio</p>
                      <p className="font-medium text-gray-900">
                        {taller.precio > 0 ? `S/ ${taller.precio}` : "Gratuito"}
                      </p>
                    </div>
                  </div>
                )}
                {taller.horario && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Horario</p>
                      <p className="font-medium text-gray-900">{taller.horario}</p>
                    </div>
                  </div>
                )}
                {taller.duracion_horas && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Duración</p>
                      <p className="font-medium text-gray-900">{taller.duracion_horas} horas</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Ubicación */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Ubicación</h2>
              <div className="space-y-3">
                {(taller.departamento_nombre || taller.provincia_nombre || taller.distrito_nombre) && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Dirección</p>
                      <p className="font-medium text-gray-900">
                        {[taller.distrito_nombre, taller.provincia_nombre, taller.departamento_nombre].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                )}
                {taller.direccion && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Referencia</p>
                      <p className="font-medium text-gray-900">{taller.direccion}</p>
                    </div>
                  </div>
                )}
                {taller.contacto && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Contacto</p>
                      <p className="font-medium text-gray-900">{taller.contacto}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Categorías */}
            {taller.categorias && taller.categorias.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Categorías</h2>
                <div className="flex flex-wrap gap-2">
                  {taller.categorias.map((cat) => (
                    <span
                      key={cat.id}
                      className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {cat.nombre}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Reseñas</h2>
            <RatingReviews type="taller" id={id} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contacto rápido */}
            {taller.contacto && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="text-sm font-medium text-gray-500 mb-4">Contacto</h3>
                <p className="text-gray-900">{taller.contacto}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
