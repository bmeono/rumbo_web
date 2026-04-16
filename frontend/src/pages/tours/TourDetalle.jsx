// ============================================================
//  src/pages/tours/TourDetalle.jsx
// ============================================================
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, MapPin, Users, Clock, Car, DollarSign, Phone, Mail, Globe, Calendar, Check, X, Edit, Trash2, AlertCircle, Star, ArrowRight } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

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

export default function TourDetalle() {
  const { id } = useParams();
  const [tour, setTour] = useState(null);
  const [lugaresData, setLugaresData] = useState([]);
  const [talleresData, setTalleresData] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("detalle");

  useEffect(() => {
    cargarDatos();
  }, [id]);

  async function cargarDatos() {
    try {
      const [tourRes, solRes, lugaresRes, talleresRes] = await Promise.all([
        api.get(`/tours/${id}`),
        api.get(`/solicitudes-tour/tour/${id}`).catch(() => ({ data: { data: [] } })),
        api.get("/lugares/?limite=200"),
        api.get("/talleres/?limite=200"),
      ]);
      
      const tourData = tourRes.data.data;
      setTour(tourData);
      setSolicitudes(solRes.data?.data || []);
      
      const allLugares = lugaresRes.data?.data || [];
      const allTalleres = talleresRes.data?.data || [];
      
      if (tourData.lugares_incluidos) {
        let lugaresInc = [];
        try {
          lugaresInc = JSON.parse(tourData.lugares_incluidos);
        } catch (e) {}
        
        const lugarIds = lugaresInc.filter(l => typeof l === 'number').map(Number);
        const tallerNombres = lugaresInc.filter(l => typeof l === 'string');
        
        const lugaresIncluded = allLugares.filter(l => lugarIds.includes(Number(l.id)));
        setLugaresData(lugaresIncluded.map(l => ({ ...l, tipo: 'lugar' })));
        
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

  async function actualizarEstadoSolicitud(solId, estado) {
    try {
      await api.put(`/solicitudes-tour/${solId}/estado`, { estado });
      cargarDatos();
    } catch (err) {
      alert("Error al actualizar");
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
        </div>
      </div>
    );
  }

  let lugaresInc = [];
  try {
    lugaresInc = tour.lugares_incluidos ? JSON.parse(tour.lugares_incluidos) : [];
  } catch (e) {}

  let serviciosInc = [];
  try {
    serviciosInc = tour.servicios_incluidos ? JSON.parse(tour.servicios_incluidos) : [];
  } catch (e) {}

  const vehiculo = VEHICULOS[tour.tipo_vehiculo] || { label: tour.tipo_vehiculo, icon: "🚌", capacidad: "" };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/mi-agencia/tours" className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500">
            <ChevronLeft className="w-5 h-5" />
            Volver a mis tours
          </Link>
          <div className="flex gap-3">
            <Link
              to={`/mi-agencia/tours/editar/${tour.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100"
            >
              <Edit className="w-4 h-4" />
              Editar
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8">
        {/* Header del Tour */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm mb-8">
          <div className="relative h-[300px] bg-gradient-to-br from-orange-400 to-orange-600">
            {tour.foto_principal ? (
              <img src={getImageUrl(tour.foto_principal)} alt={tour.titulo} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl text-white/50">
                🏔️
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-white/90 px-3 py-1 rounded-full text-sm font-medium">
                  {vehiculo.icon} {vehiculo.label}
                </span>
                {tour.cerrado && (
                  <span className="bg-gray-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    🔒 Inactivo
                  </span>
                )}
                {tour.validado === 0 && (
                  <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-medium">
                    ⏳ Pendiente validación
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-bold text-white">{tour.titulo}</h1>
              {tour.nombre_empresa && (
                <p className="text-white/80 mt-1">Por {tour.nombre_empresa}</p>
              )}
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6">
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <Clock className="w-6 h-6 text-orange-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{tour.duracion_dias}</p>
              <p className="text-sm text-gray-500">día{tour.duracion_dias !== 1 ? "s" : ""}</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <Users className="w-6 h-6 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{tour.personas_minimas}-{tour.personas_maximas}</p>
              <p className="text-sm text-gray-500">personas</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <Car className="w-6 h-6 text-green-500 mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{vehiculo.label}</p>
              <p className="text-sm text-gray-500">{vehiculo.capacidad}</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <DollarSign className="w-6 h-6 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {tour.precio_unitario ? `S/${tour.precio_unitario}` : tour.precio_grupo ? `S/${tour.precio_grupo}` : "Consultar"}
              </p>
              <p className="text-sm text-gray-500">{tour.precio_unitario ? "por persona" : tour.precio_grupo ? "precio grupo" : ""}</p>
              {tour.precio_grupo && (
                <p className="text-sm text-green-600 mt-1">
                  {tour.precio_unitario ? `S/${tour.precio_grupo} grupo` : ""}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setTab("detalle")}
            className={`pb-3 px-2 font-medium transition ${
              tab === "detalle" ? "text-orange-500 border-b-2 border-orange-500" : "text-gray-500"
            }`}
          >
            Detalle del Tour
          </button>
          <button
            onClick={() => setTab("solicitudes")}
            className={`pb-3 px-2 font-medium transition flex items-center gap-2 ${
              tab === "solicitudes" ? "text-orange-500 border-b-2 border-orange-500" : "text-gray-500"
            }`}
          >
            Solicitudes ({solicitudes.length})
            {solicitudes.filter(s => s.estado === "pendiente").length > 0 && (
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                {solicitudes.filter(s => s.estado === "pendiente").length}
              </span>
            )}
          </button>
        </div>

        {/* Tab: Detalle */}
        {tab === "detalle" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Descripción */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-3">Descripción</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {tour.descripcion || "Sin descripción"}
                </p>
              </div>

              {/* Lugares y Talleres Incluidos */}
              {(lugaresData.length > 0 || talleresData.length > 0) && (
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-orange-500" />
                    Lugares y Talleres del Tour
                  </h2>
                  <div className="space-y-3">
                    {lugaresData.map((lugar, index) => (
                      <Link key={`l-${lugar.id}`} to={`/lugares/${lugar.id}`}
                        className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition">
                        <span className="w-8 h-8 bg-orange-500 text-white text-sm rounded-full flex items-center justify-center font-bold">{index + 1}</span>
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                          {lugar.imagen_portada ? (
                            <img src={getImageUrl(lugar.imagen_portada)} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><MapPin className="w-5 h-5 text-gray-400" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm truncate">{lugar.nombre}</p>
                          <p className="text-xs text-gray-500">{[lugar.distrito, lugar.provincia, lugar.departamento].filter(Boolean).join(", ")}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </Link>
                    ))}
                    {talleresData.map((taller, index) => (
                      <Link key={`t-${taller.id}`} to={`/talleres/${taller.id}`}
                        className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition">
                        <span className="w-8 h-8 bg-purple-500 text-white text-sm rounded-full flex items-center justify-center font-bold">{lugaresData.length + index + 1}</span>
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                          {taller.imagen_portada ? (
                            <img src={getImageUrl(taller.imagen_portada)} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Star className="w-5 h-5 text-gray-400" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900 text-sm truncate">{taller.nombre}</p>
                            <span className="px-1.5 py-0.5 bg-purple-200 text-purple-700 text-xs rounded">Taller</span>
                          </div>
                          {taller.horario && <p className="text-xs text-gray-500">{taller.horario}</p>}
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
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

              {/* Observaciones */}
              {tour.observaciones && (
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="font-semibold text-gray-900 mb-3">Observaciones</h2>
                  <p className="text-gray-600">{tour.observaciones}</p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Servicios Incluidos */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Servicios Incluidos</h3>
                {serviciosInc.length > 0 ? (
                  <div className="space-y-2">
                    {serviciosInc.map(serv => (
                      <div key={serv} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-gray-700">{SERVICIOS_LABELS[serv] || serv}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No hay servicios definidos</p>
                )}

                {tour.servicios_no_incluidos && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">No Incluye</h4>
                    <p className="text-sm text-gray-500">{tour.servicios_no_incluidos}</p>
                  </div>
                )}
              </div>

              {/* Información de contacto */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Agencia</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-lg">🏢</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{tour.nombre_empresa || tour.agencia_nombre}</p>
                      {tour.agencia_telefono && <p className="text-sm text-gray-500">{tour.agencia_telefono}</p>}
                    </div>
                  </div>
                  {tour.agencia_web && (
                    <a href={tour.agencia_web} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-orange-500 hover:text-orange-600 text-sm">
                      <Globe className="w-4 h-4" />
                      {tour.agencia_web}
                    </a>
                  )}
                </div>
              </div>

              {/* Punto de encuentro */}
              {tour.punto_encuentro && (
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-orange-500" />
                    Punto de Encuentro
                  </h3>
                  <p className="text-gray-700">{tour.punto_encuentro}</p>
                  {tour.hora_salida && (
                    <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Salida: {tour.hora_salida}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Solicitudes */}
        {tab === "solicitudes" && (
          <div className="space-y-6">
            {solicitudes.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center shadow-sm">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700">No hay solicitudes</h3>
                <p className="text-gray-500">Las solicitudes de clientes aparecerán aquí</p>
              </div>
            ) : (
              solicitudes.map(sol => (
                <div key={sol.id} className={`bg-white rounded-xl p-6 shadow-sm border-l-4 ${
                  sol.estado === "pendiente" ? "border-orange-500" :
                  sol.estado === "confirmado" ? "border-green-500" : "border-orange-400"
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="font-semibold text-lg text-gray-900">{sol.nombre_cliente}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          sol.estado === "pendiente" ? "bg-orange-100 text-orange-700" :
                          sol.estado === "confirmado" ? "bg-green-100 text-green-700" :
                          "bg-orange-100 text-orange-700"
                        }`}>
                          {sol.estado}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <span className="block text-xs text-gray-400 uppercase">Tour</span>
                          <span className="font-medium">{sol.tour_titulo}</span>
                        </div>
                        <div>
                          <span className="block text-xs text-gray-400 uppercase">Email</span>
                          <span>{sol.email_cliente}</span>
                        </div>
                        <div>
                          <span className="block text-xs text-gray-400 uppercase">Teléfono</span>
                          <span>{sol.telefono || "No proporcionado"}</span>
                        </div>
                        <div>
                          <span className="block text-xs text-gray-400 uppercase">Personas</span>
                          <span>{sol.cantidad_personas}</span>
                        </div>
                      </div>
                      {sol.fecha_preferida && (
                        <p className="text-sm text-gray-600 mt-3 flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Fecha preferida: {new Date(sol.fecha_preferida).toLocaleDateString("es-PE")}
                        </p>
                      )}
                      {sol.mensaje && (
                        <p className="text-sm text-gray-600 mt-3 bg-gray-50 p-3 rounded-lg">
                          "{sol.mensaje}"
                        </p>
                      )}
                    </div>
                    {sol.estado === "pendiente" && (
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => actualizarEstadoSolicitud(sol.id, "confirmado")}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm font-medium"
                        >
                          Confirmar
                        </button>
                        <button
                          onClick={() => actualizarEstadoSolicitud(sol.id, "cancelado")}
                          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 text-sm font-medium"
                        >
                          Rechazar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
