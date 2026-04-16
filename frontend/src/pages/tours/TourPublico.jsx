// ============================================================
//  src/pages/tours/TourPublico.jsx
// ============================================================
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, MapPin, Users, Clock, Car, DollarSign, Phone, Mail, Globe, Calendar, Check, AlertCircle, Send, User, Star, ArrowRight, AlertTriangle, Lock, Info, MessageCircle } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";
import { useAuth } from "../../context/AuthContext";

const VEHICULOS = {
  auto: { label: "Auto", icon: "🚗", capacidad: "1-4 personas" },
  minivan: { label: "Minivan", icon: "🚐", capacidad: "5-8 personas" },
  combi: { label: "Combi", icon: "🚌", capacidad: "9-15 personas" },
  bus: { label: "Bus", icon: "🚌", capacidad: "16-50 personas" },
};

const SERVICIOS_LABELS = {
  transporte: "Transporte",
  guia: "Guía profesional",
  entrada: "Entradas a atractivos",
  almuerzo: "Almuerzo incluido",
  desayuno: "Desayuno",
  cena: "Cena",
  hotel: "Hospedaje",
  seguro: "Seguro de viaje",
  botiquin: "Botiquín de primeros auxilios",
  wifi: "WiFi en el vehículo",
  audio: "Sistema de audio",
  aire: "Aire acondicionado",
};

export default function TourPublico() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const [tour, setTour] = useState(null);
  const [lugaresData, setLugaresData] = useState([]);
  const [talleresData, setTalleresData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [sending, setSending] = useState(false);
  const [miSolicitud, setMiSolicitud] = useState(null);

  const [form, setForm] = useState({
    nombre_cliente: "",
    email_cliente: "",
    telefono: "",
    cantidad_personas: 1,
    fecha_preferida: "",
    mensaje: "",
  });

  useEffect(() => {
    cargarTour();
  }, [id]);

  useEffect(() => {
    if (usuario) {
      setForm(prev => ({
        ...prev,
        nombre_cliente: usuario.nombre || "",
        email_cliente: usuario.email || "",
      }));
    }
  }, [usuario]);

  async function cargarTour() {
    try {
      const promises = [
        api.get(`/tours/${id}`),
        api.get("/lugares/?limite=200"),
        api.get("/talleres/?limite=200"),
      ];
      
      if (usuario?.email) {
        promises.push(api.get("/solicitudes-tour/mis-solicitudes"));
      }
      
      const results = await Promise.all(promises);
      
      const tourRes = results[0];
      const lugaresRes = results[1];
      const talleresRes = results[2];
      
      const tourData = tourRes.data.data;
      setTour(tourData);
      
      // Buscar si el usuario ya tiene una solicitud para este tour
      if (results[3]) {
        const misSolicitudes = results[3].data.data || [];
        const solicitudTour = misSolicitudes.find(s => s.tour_id === parseInt(id));
        if (solicitudTour) {
          setMiSolicitud(solicitudTour);
        }
      }
      
      const allLugares = lugaresRes.data?.data || [];
      const allTalleres = talleresRes.data?.data || [];
      
      if (tourData.lugares_incluidos) {
        let lugaresInc = [];
        try {
          lugaresInc = JSON.parse(tourData.lugares_incluidos);
        } catch (e) {
          console.error("Error parseando lugares_incluidos:", e);
        }
        
        // Extraer IDs de lugares y nombres de talleres
        const lugarIds = lugaresInc.filter(l => typeof l === 'number').map(Number);
        const tallerNombres = lugaresInc.filter(l => typeof l === 'string');
        
        // Filtrar lugares por ID
        const lugaresIncluded = allLugares.filter(l => lugarIds.includes(Number(l.id)));
        setLugaresData(lugaresIncluded.map(l => ({ ...l, tipo: 'lugar' })));
        
        // Filtrar talleres por nombre (búsqueda parcial)
        const talleresIncluded = allTalleres.filter(t => {
          const nombreNormalizado = (t.nombre || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          return tallerNombres.some(nombre => {
            const nombreBusqueda = nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            return nombreNormalizado.includes(nombreBusqueda) || nombreBusqueda.includes(nombreNormalizado);
          });
        });
        setTalleresData(talleresIncluded.map(t => ({ ...t, tipo: 'taller' })));
      }
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function enviarSolicitud(e) {
    e.preventDefault();
    if (!form.nombre_cliente.trim() || !form.email_cliente.trim() || !form.telefono.trim() || !form.fecha_preferida || form.cantidad_personas < 1) {
      alert("Por favor completa todos los campos obligatorios");
      return;
    }

    setSending(true);
    try {
      await api.post("/solicitudes-tour/", {
        tour_id: parseInt(id),
        nombre_cliente: form.nombre_cliente,
        email_cliente: form.email_cliente,
        telefono: form.telefono,
        cantidad_personas: parseInt(form.cantidad_personas),
        fecha_preferida: form.fecha_preferida || null,
        mensaje: form.mensaje,
      });
      alert("¡Solicitud enviada exitosamente! La agencia se pondrá en contacto contigo.");
      setShowForm(false);
      setForm({
        ...form,
        cantidad_personas: 1,
        fecha_preferida: "",
        mensaje: "",
      });
      cargarTour();
    } catch (err) {
      alert("Error al enviar la solicitud: " + (err.response?.data?.message || err.message));
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Tour no encontrado</h2>
          <Link to="/tours" className="text-orange-500 hover:text-orange-600 mt-4 inline-block">
            Ver todos los tours
          </Link>
        </div>
      </div>
    );
  }

  let serviciosInc = [];
  try {
    serviciosInc = tour.servicios_incluidos ? JSON.parse(tour.servicios_incluidos) : [];
  } catch (e) {}

  const vehiculo = VEHICULOS[tour.tipo_vehiculo] || { label: tour.tipo_vehiculo, icon: "🚌", capacidad: "" };
  const participantesActuales = tour.participantes_actuales || 0;
  const esModalidadMinimo = tour.modalidad === "minimo";
  const minimoAlcanzado = esModalidadMinimo ? participantesActuales >= (tour.minimo_participantes || 0) : true;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Link to="/tours" className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500">
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Volver a tours</span>
            <span className="sm:hidden">Volver</span>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm mb-6">
          <div className="relative h-48 sm:h-64 md:h-80 lg:h-[300px] bg-gradient-to-br from-orange-400 to-orange-600">
            {tour.foto_principal ? (
              <img src={getImageUrl(tour.foto_principal)} alt={tour.titulo} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl sm:text-7xl md:text-8xl text-white/50">
                🏔️
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="bg-white/90 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                  {vehiculo.icon} {vehiculo.label}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">{tour.titulo}</h1>
              {tour.nombre_empresa && (
                <p className="text-white/80 text-sm sm:text-base mt-1">Por {tour.nombre_empresa}</p>
              )}
            </div>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 p-3 sm:p-6">
            <div className="text-center p-2 sm:p-4 bg-orange-50 rounded-xl">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">{tour.duracion_dias}</p>
              <p className="text-xs sm:text-sm text-gray-500">día{tour.duracion_dias !== 1 ? "s" : ""}</p>
            </div>
            <div className="text-center p-2 sm:p-4 bg-blue-50 rounded-xl">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">{tour.personas_minimas}-{tour.personas_maximas}</p>
              <p className="text-xs sm:text-sm text-gray-500">personas</p>
            </div>
            <div className="text-center p-2 sm:p-4 bg-green-50 rounded-xl">
              <Car className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-base sm:text-lg md:text-xl font-bold text-gray-900">{vehiculo.label}</p>
              <p className="text-xs sm:text-sm text-gray-500">{vehiculo.capacidad}</p>
            </div>
            <div className="text-center p-2 sm:p-4 bg-purple-50 rounded-xl">
              <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                {tour.precio_unitario ? `S/${tour.precio_unitario}` : "Consultar"}
              </p>
              <p className="text-xs sm:text-sm text-gray-500">por persona</p>
            </div>
          </div>

          {/* Participantes y Modalidad */}
          {tour.cerrado ? (
            <div className="mx-3 sm:mx-6 mb-4 p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-center gap-3">
              <Lock className="w-5 h-5 text-orange-500 flex-shrink-0" />
              <p className="text-sm text-orange-700 font-medium">Este tour está cerrado y no acepta nuevas inscripciones</p>
            </div>
          ) : esModalidadMinimo ? (
            <div className={`mx-3 sm:mx-6 mb-4 p-3 rounded-xl flex items-center gap-3 ${
              minimoAlcanzado ? "bg-green-50 border border-green-200" : "bg-yellow-50 border border-yellow-200"
            }`}>
              {minimoAlcanzado ? (
                <>
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <p className="text-sm text-green-700 font-medium">
                    Tour activo ({participantesActuales}/{tour.minimo_participantes} participantes) - ¡Listo para partir!
                  </p>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                  <p className="text-sm text-yellow-700 font-medium">
                    Faltan {tour.minimo_participantes - participantesActuales} personas para activar el tour ({participantesActuales}/{tour.minimo_participantes})
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="mx-3 sm:mx-6 mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3">
              <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />
              <p className="text-sm text-blue-700 font-medium">
                Tour libre - {participantesActuales} participante{participantesActuales !== 1 ? "s" : ""}. Puedes reservar cuando quieras.
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Descripción */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-3">Descripción</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {tour.descripcion || "Sin descripción disponible"}
              </p>
            </div>

            {/* Lugares y Talleres Incluidos */}
            {(lugaresData.length > 0 || talleresData.length > 0) && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-orange-500" />
                  Itinerario del Tour
                </h2>
                
                <div className="space-y-4">
                  {/* Lugares */}
                  {lugaresData.map((lugar, index) => (
                    <Link key={`lugar-${lugar.id}`} to={`/lugares/${lugar.id}`}
                      className="flex gap-4 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition group">
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                        {lugar.imagen_portada ? (
                          <img src={getImageUrl(lugar.imagen_portada)} alt={lugar.nombre} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><MapPin className="w-8 h-8 text-gray-400" /></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-6 h-6 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{index + 1}</span>
                          <h3 className="font-semibold text-gray-900 group-hover:text-orange-600">{lugar.nombre}</h3>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2">{lugar.descripcion}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                          <MapPin className="w-3 h-3" />
                          <span>{[lugar.distrito, lugar.provincia, lugar.departamento].filter(Boolean).join(", ")}</span>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-orange-500 self-center" />
                    </Link>
                  ))}
                  
                  {/* Talleres */}
                  {talleresData.map((taller, index) => (
                    <Link key={`taller-${taller.id}`} to={`/talleres/${taller.id}`}
                      className="flex gap-4 p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition group">
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                        {taller.imagen_portada ? (
                          <img src={getImageUrl(taller.imagen_portada)} alt={taller.nombre} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Star className="w-8 h-8 text-gray-400" /></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-6 h-6 bg-purple-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{lugaresData.length + index + 1}</span>
                          <h3 className="font-semibold text-gray-900 group-hover:text-purple-600">{taller.nombre}</h3>
                          <span className="px-2 py-0.5 bg-purple-200 text-purple-700 text-xs rounded-full">Taller</span>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2">{taller.descripcion}</p>
                        {taller.horario && (
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                            <Clock className="w-3 h-3" />
                            <span>{taller.horario}</span>
                          </div>
                        )}
                        {taller.precio !== undefined && taller.precio !== null && (
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                            <DollarSign className="w-3 h-3" />
                            <span>{taller.precio > 0 ? `S/ ${taller.precio}` : "Gratis"}</span>
                          </div>
                        )}
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-500 self-center" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Fotos */}
            {(tour.foto_adicional_1 || tour.foto_adicional_2) && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4">Galería</h2>
                <div className="grid grid-cols-2 gap-4">
                  {tour.foto_adicional_1 && (
                    <img src={getImageUrl(tour.foto_adicional_1)} alt="Tour 2" className="rounded-xl w-full h-48 object-cover" />
                  )}
                  {tour.foto_adicional_2 && (
                    <img src={getImageUrl(tour.foto_adicional_2)} alt="Tour 3" className="rounded-xl w-full h-48 object-cover" />
                  )}
                </div>
              </div>
            )}

            {/* Servicios */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4">Servicios Incluidos</h2>
              {serviciosInc.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {serviciosInc.map(serv => (
                    <div key={serv} className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{SERVICIOS_LABELS[serv] || serv}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No hay servicios definidos</p>
              )}

              {tour.servicios_no_incluidos && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">No Incluye</h4>
                  <p className="text-sm text-gray-500">{tour.servicios_no_incluidos}</p>
                </div>
              )}
            </div>

            {/* Observaciones */}
            {tour.observaciones && (
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-3">Observaciones</h2>
                <p className="text-gray-600">{tour.observaciones}</p>
              </div>
            )}
          </div>

          {/* Sidebar - Sticky en desktop */}
          <div className="space-y-4 sm:space-y-6 lg:sticky lg:top-4">
            {/* Solicitar Tour o Estado de Solicitud */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              {miSolicitud ? (
                /* El usuario ya tiene una solicitud */
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Tu Solicitud</h3>
                  
                  {miSolicitud.estado === "pendiente" && (
                    <div className="text-center p-4 bg-orange-50 rounded-xl border border-orange-200">
                      <Clock className="w-10 h-10 text-orange-500 mx-auto mb-2" />
                      <p className="font-semibold text-orange-700">Solicitud Pendiente</p>
                      <p className="text-sm text-orange-600 mt-1">La agencia está revisando tu solicitud</p>
                    </div>
                  )}
                  
                  {miSolicitud.estado === "confirmado" && (
                    <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
                      <Check className="w-10 h-10 text-green-500 mx-auto mb-2" />
                      <p className="font-semibold text-green-700">¡Solicitud Confirmada!</p>
                      <p className="text-sm text-green-600 mt-1">La agencia ha aceptado tu solicitud</p>
                    </div>
                  )}
                  
                  {miSolicitud.estado === "cancelado" && (
                    <div className="text-center p-4 bg-red-50 rounded-xl border border-red-200">
                      <X className="w-10 h-10 text-red-500 mx-auto mb-2" />
                      <p className="font-semibold text-red-700">Solicitud Rechazada</p>
                      <p className="text-sm text-red-600 mt-1">La agencia no pudo aceptar tu solicitud</p>
                    </div>
                  )}
                  
                  {/* Detalles de la solicitud */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Tour:</span>
                      <span className="font-medium text-gray-900">{tour.titulo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Personas:</span>
                      <span className="font-medium text-gray-900">{miSolicitud.cantidad_personas}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Fecha:</span>
                      <span className="font-medium text-gray-900">
                        {miSolicitud.fecha_preferida ? new Date(miSolicitud.fecha_preferida).toLocaleDateString("es-PE") : "Sin fecha"}
                      </span>
                    </div>
                  </div>
                  
                  {/* Mensaje de la agencia (si existe) */}
                  {miSolicitud.notas_agencia && (
                    <div className="bg-gray-50 rounded-lg p-4 mt-4">
                      <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        Respuesta de la agencia:
                      </p>
                      <p className="text-gray-700">{miSolicitud.notas_agencia}</p>
                    </div>
                  )}
                  
                  {/* Botón para ver todas mis solicitudes */}
                  <Link 
                    to="/mis-solicitudes"
                    className="block w-full text-center py-2 text-orange-500 hover:text-orange-600 text-sm font-medium"
                  >
                    Ver todas mis solicitudes →
                  </Link>
                </div>
              ) : (
                /* El usuario no tiene solicitud - mostrar formulario */
                <>
                  <h3 className="font-semibold text-gray-900 mb-4">Solicitar este Tour</h3>
                  
                  {!showForm ? (
                    <div className="space-y-4">
                      {(tour.precio_unitario || tour.precio_grupo) && (
                        <div className="text-center p-4 bg-orange-50 rounded-xl">
                          <p className="text-3xl font-bold text-orange-500">
                            {tour.precio_unitario ? `S/${tour.precio_unitario}` : `S/${tour.precio_grupo}`}
                          </p>
                          <p className="text-sm text-gray-500">{tour.precio_unitario ? "por persona" : "precio grupo"}</p>
                          {tour.precio_grupo && (
                            <p className="text-sm text-green-600 mt-1">
                              {tour.precio_unitario ? `S/${tour.precio_grupo} grupo` : ""}
                            </p>
                          )}
                        </div>
                      )}
                      {tour.cerrado ? (
                        <button
                          disabled
                          className="w-full py-3 bg-gray-400 text-white rounded-lg font-medium flex items-center justify-center gap-2 cursor-not-allowed"
                        >
                          <Lock className="w-5 h-5" />
                          Tour cerrado
                        </button>
                      ) : (
                        <button
                          onClick={() => setShowForm(true)}
                          className="w-full py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium flex items-center justify-center gap-2"
                        >
                          <Send className="w-5 h-5" />
                          Solicitar Tour
                        </button>
                      )}
                      {tour.cerrado ? (
                        <p className="text-xs text-gray-500 text-center">
                          Este tour ya no acepta nuevas inscripciones
                        </p>
                      ) : esModalidadMinimo ? (
                        <p className="text-xs gray-500 text-center">
                          {minimoAlcanzado 
                            ? "¡Tour activo! Regístrate ahora para asegurar tu lugar"
                            : `¡Únete! Faltan ${tour.minimo_participantes - participantesActuales} personas para activar el tour`
                          }
                        </p>
                      ) : (
                        <p className="text-xs text-gray-500 text-center">
                          Disponible sin mínimo. Puedes reservar cuando quieras
                        </p>
                      )}
                    </div>
                  ) : (
                <form onSubmit={enviarSolicitud} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={form.nombre_cliente}
                        onChange={(e) => setForm({...form, nombre_cliente: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
                        placeholder="Tu nombre completo"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        value={form.email_cliente}
                        onChange={(e) => setForm({...form, email_cliente: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
                        placeholder="tu@email.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        value={form.telefono}
                        onChange={(e) => setForm({...form, telefono: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
                        placeholder="+51 999 888 777"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad de Personas *</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        value={form.cantidad_personas}
                        onChange={(e) => setForm({...form, cantidad_personas: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
                        min={tour.personas_minimas}
                        max={tour.personas_maximas}
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Capacidad: {tour.personas_minimas}-{tour.personas_maximas} personas
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Preferida *</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="date"
                        value={form.fecha_preferida}
                        onChange={(e) => setForm({...form, fecha_preferida: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje (opcional)</label>
                    <textarea
                      value={form.mensaje}
                      onChange={(e) => setForm({...form, mensaje: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                      rows={3}
                      placeholder="¿Alguna preferencia o consulta?"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={sending}
                      className="flex-1 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {sending ? "Enviando..." : "Enviar Solicitud"}
                    </button>
                  </div>
                </form>
                  )}
                </>
              )}
            </div>

            {/* Agencia Info */}
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Información de la Agencia</h3>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-lg sm:text-xl">🏢</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 text-sm sm:text-base truncate">{tour.nombre_empresa || tour.agencia_nombre}</p>
                    {tour.agencia_telefono && <p className="text-xs sm:text-sm text-gray-500">{tour.agencia_telefono}</p>}
                  </div>
                </div>
                {tour.agencia_email && (
                  <a href={`mailto:${tour.agencia_email}`} className="flex items-center gap-2 text-orange-500 hover:text-orange-600 text-xs sm:text-sm">
                    <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span className="truncate">{tour.agencia_email}</span>
                  </a>
                )}
                {tour.agencia_web && (
                  <a href={tour.agencia_web} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-orange-500 hover:text-orange-600 text-xs sm:text-sm">
                    <Globe className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span className="truncate">{tour.agencia_web}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Punto de encuentro */}
            {tour.punto_encuentro && (
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                  Punto de Encuentro
                </h3>
                <p className="text-gray-700 text-sm sm:text-base">{tour.punto_encuentro}</p>
                {tour.hora_salida && (
                  <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2 flex items-center gap-1">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                    Hora de salida: {tour.hora_salida}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Botón flotante en móvil para solicitar tour */}
      {!showForm && !tour.cerrado && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg">
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-3 bg-orange-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            Solicitar Tour - S/{tour.precio_unitario || "?"}
          </button>
        </div>
      )}
    </div>
  );
}
