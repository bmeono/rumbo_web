import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Edit, Eye, Users, DollarSign, Clock, MapPin, Trash2, Bell, Lock, Unlock, AlertTriangle, Check, X, MessageSquare, Send } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const VEHICULOS = {
  auto: "🚗",
  minivan: "🚐",
  combi: "🚌",
  bus: "🚌",
};

export default function MisTours() {
  const [tours, setTours] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("tours");
  const [notifCount, setNotifCount] = useState(0);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [respuestaMensaje, setRespuestaMensaje] = useState("");
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const [toursRes, solRes] = await Promise.all([
        api.get("/tours/mis-tours"),
        api.get("/solicitudes-tour/mis-solicitudes"),
      ]);
      console.log("[MisTours] Tours:", toursRes.data);
      console.log("[MisTours] Solicitudes:", solRes.data);
      setTours(toursRes.data.data || []);
      setSolicitudes(solRes.data.data || []);
      const pendientes = (solRes.data.data || []).filter(s => s.estado === "pendiente").length;
      setNotifCount(pendientes);
    } catch (err) {
      console.error("Error cargando datos:", err);
      console.error("Error response:", err.response);
    } finally {
      setLoading(false);
    }
  }

  async function actualizarEstadoSolicitud(id, estado) {
    try {
      await api.put(`/solicitudes-tour/${id}/estado`, { estado });
      cargarDatos();
    } catch (err) {
      alert("Error al actualizar estado");
    }
  }

async function cerrarTour(tourId, cerrada) {
    if (!cerrada && !confirm("¿Desactivar este tour? Ya no aparecerá en la lista pública.")) return;
    if (cerrada && !confirm("¿Activar este tour? Volverá a aparecer en la lista pública.")) return;
    
    try {
      if (cerrada) {
        await api.post(`/tours/${tourId}/reabrir`);
      } else {
        await api.post(`/tours/${tourId}/cerrar`);
      }
      cargarDatos();
    } catch (err) {
      alert("Error al " + (cerrada ? "activar" : "desactivar") + " el tour");
    }
  }

  async function enviarRespuesta(solicitudId, estado) {
    if (!respuestaMensaje.trim()) {
      alert("Por favor escribe un mensaje de respuesta");
      return;
    }
    
    setEnviandoRespuesta(true);
    try {
      await api.put(`/solicitudes-tour/${solicitudId}/estado`, { 
        estado,
        notas_agencia: respuestaMensaje 
      });
      alert(`Solicitud ${estado === 'confirmado' ? 'confirmada' : 'rechazada'} correctamente`);
      setSolicitudSeleccionada(null);
      setRespuestaMensaje("");
      cargarDatos();
    } catch (err) {
      alert("Error al enviar respuesta");
    } finally {
      setEnviandoRespuesta(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  const solicitudesPendientes = solicitudes.filter(s => s.estado === "pendiente");
  const solicitudesConfirmadas = solicitudes.filter(s => s.estado === "confirmado");
  const solicitudesCanceladas = solicitudes.filter(s => s.estado === "cancelado");

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Mi Agencia - Tours</h1>
            <p className="text-gray-500 text-sm sm:text-base hidden sm:block">Gestiona tus tours y solicitudes de clientes</p>
          </div>
          <Link
            to="/mi-agencia/tours/nuevo"
            className="inline-flex items-center justify-center gap-2 bg-orange-500 text-white px-4 sm:px-5 py-2.5 rounded-lg hover:bg-orange-600 transition text-sm sm:text-base"
          >
            <Plus className="w-5 h-5" />
            <span className="sm:hidden">Nuevo</span>
            <span className="hidden sm:inline">Crear Tour</span>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 sm:gap-4 mb-4 sm:mb-6 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setTab("tours")}
            className={`pb-3 px-2 font-medium transition whitespace-nowrap ${
              tab === "tours"
                ? "text-orange-500 border-b-2 border-orange-500"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Mis Tours ({tours.length})
          </button>
          <button
            onClick={() => setTab("solicitudes")}
            className={`pb-3 px-2 font-medium transition flex items-center gap-2 whitespace-nowrap ${
              tab === "solicitudes"
                ? "text-orange-500 border-b-2 border-orange-500"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Solicitudes
            {notifCount > 0 && (
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                {notifCount}
              </span>
            )}
          </button>
        </div>

        {/* Tab: Tours */}
        {tab === "tours" && (
          <>
            {tours.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center shadow-sm">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No tienes tours creados</h3>
                <p className="text-gray-500 mb-6">Crea tu primer tour para empezar a recibir solicitudes</p>
                <Link
                  to="/mi-agencia/tours/nuevo"
                  className="inline-flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-lg hover:bg-orange-600"
                >
                  <Plus className="w-5 h-5" />
                  Crear Tour
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tours.map(tour => {
                  const participantes = tour.participantes_actuales || 0;
                  const esMinimo = tour.modalidad === "minimo";
                  const minAlcanzado = esMinimo ? participantes >= (tour.minimo_participantes || 0) : true;
                  const puedeCerrar = esMinimo ? minAlcanzado : true;
                  
                  return (
                    <div key={tour.id} className={`bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition ${tour.cerrado ? "opacity-75" : ""}`}>
                      <div className="relative h-40 bg-gradient-to-br from-orange-400 to-orange-600">
                        {tour.foto_principal ? (
                          <img src={getImageUrl(tour.foto_principal)} alt={tour.titulo} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-5xl text-white/50">
                            🏔️
                          </div>
                        )}
                        <div className="absolute top-3 right-3 bg-white/90 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                          {VEHICULOS[tour.tipo_vehiculo] || "🚌"} {tour.tipo_vehiculo}
                        </div>
                        {tour.cerrado && (
                          <div className="absolute top-3 left-3 bg-gray-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Inactivo
                          </div>
                        )}
                        {!tour.cerrado && tour.validado === 0 && (
                          <div className="absolute top-3 left-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-medium">
                            ⏳ Pendiente validación
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-2">{tour.titulo}</h3>
                        <p className="text-gray-500 text-sm mb-3 line-clamp-2">{tour.descripcion_corta || tour.descripcion}</p>
                        
                        <div className="flex flex-wrap gap-2 text-xs text-gray-600 mb-3">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {tour.duracion_dias} día{tour.duracion_dias !== 1 ? "s" : ""}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {tour.personas_minimas}-{tour.personas_maximas} pers.
                          </span>
                        </div>

                        {/* Participantes y Modalidad */}
                        <div className={`p-2 rounded-lg mb-3 ${tour.cerrado ? "bg-gray-100" : esMinimo ? (minAlcanzado ? "bg-green-50" : "bg-yellow-50") : "bg-blue-50"}`}>
                          <div className="flex items-center gap-2 text-xs">
                            {tour.cerrado ? (
                              <>
                                <Lock className="w-4 h-4 text-gray-500" />
                                <span className="text-gray-600">Tour cerrado</span>
                              </>
                            ) : esMinimo ? (
                              <>
                                {minAlcanzado ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : (
                                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                                )}
                                <span className={`font-medium ${minAlcanzado ? "text-green-700" : "text-yellow-700"}`}>
                                  {participantes}/{tour.minimo_participantes} participantes
                                </span>
                                {!minAlcanzado && (
                                  <span className="text-yellow-600">
                                    (faltan {tour.minimo_participantes - participantes})
                                  </span>
                                )}
                              </>
                            ) : (
                              <>
                                <Users className="w-4 h-4 text-blue-500" />
                                <span className="text-blue-700 font-medium">
                                  {participantes} participante{participantes !== 1 ? "s" : ""} - Libre
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {(tour.precio_unitario || tour.precio_grupo) && (
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <span className="text-2xl font-bold text-orange-500">
                                {tour.precio_unitario ? `S/${tour.precio_unitario}` : tour.precio_grupo ? `S/${tour.precio_grupo}` : ""}
                              </span>
                              {tour.precio_grupo && (
                                <span className="text-sm text-green-600 ml-2">
                                  G: S/{tour.precio_grupo}
                                </span>
                              )}
                            </div>
                            <span className="text-sm text-gray-500">{tour.precio_unitario ? "por persona" : "grupo"}</span>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Link
                            to={`/mi-agencia/tours/${tour.id}`}
                            className="flex-1 flex items-center justify-center gap-1 bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
                          >
                            <Eye className="w-4 h-4" />
                            Ver
                          </Link>
                        </div>

                        {/* Botón Activar/Desactivar Tour */}
                        <button
                          onClick={() => cerrarTour(tour.id, tour.cerrado)}
                          className={`w-full mt-2 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition ${
                            tour.cerrado
                              ? "bg-green-50 text-green-600 hover:bg-green-100"
                              : puedeCerrar
                                ? "bg-orange-50 text-orange-600 hover:bg-orange-100"
                                : "bg-gray-100 text-gray-400 cursor-not-allowed"
                          }`}
                          disabled={!puedeCerrar && !tour.cerrado}
                          title={!puedeCerrar && !tour.cerrado ? `Necesitas ${tour.minimo_participantes - participantes} más participantes para desactivar` : ""}
                        >
                          {tour.cerrado ? (
                            <>
                              <Unlock className="w-4 h-4" />
                              Activar Tour
                            </>
                          ) : puedeCerrar ? (
                            <>
                              <Lock className="w-4 h-4" />
                              Desactivar Tour
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4" />
                              Desactivar (faltan {tour.minimo_participantes - participantes})
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Tab: Solicitudes */}
        {tab === "solicitudes" && (
          <div className="space-y-6">
            {/* Pendientes */}
            {solicitudesPendientes.length > 0 && (
              <div>
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-orange-500" />
                  Solicitudes Pendientes ({solicitudesPendientes.length})
                </h2>
                <div className="space-y-4">
                  {solicitudesPendientes.map(sol => (
                    <div key={sol.id} className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-orange-500">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900">{sol.nombre_cliente}</h3>
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">Pendiente</span>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="block text-xs text-gray-400">Tour</span>
                              <span className="font-medium">{sol.tour_titulo}</span>
                            </div>
                            <div>
                              <span className="block text-xs text-gray-400">Email</span>
                              <span>{sol.email_cliente}</span>
                            </div>
                            <div>
                              <span className="block text-xs text-gray-400">Teléfono</span>
                              <span>{sol.telefono || "No proporcionado"}</span>
                            </div>
                            <div>
                              <span className="block text-xs text-gray-400">Personas</span>
                              <span>{sol.cantidad_personas}</span>
                            </div>
                          </div>
                          {sol.fecha_preferida && (
                            <p className="text-sm text-gray-500 mt-2">
                              Fecha preferida: {new Date(sol.fecha_preferida).toLocaleDateString("es-PE")}
                            </p>
                          )}
                          {sol.mensaje && (
                            <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">
                              "{sol.mensaje}"
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => setSolicitudSeleccionada(sol)}
                            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 text-sm font-medium flex items-center gap-2"
                          >
                            <MessageSquare className="w-4 h-4" />
                            Ver y Responder
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Confirmadas */}
            {solicitudesConfirmadas.length > 0 && (
              <div>
                <h2 className="font-semibold text-gray-900 mb-4 text-green-600">
                  Confirmadas ({solicitudesConfirmadas.length})
                </h2>
                <div className="grid gap-4">
                  {solicitudesConfirmadas.map(sol => (
                    <div key={sol.id} className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-green-500">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">{sol.nombre_cliente}</h3>
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Confirmado</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{sol.tour_titulo}</span>
                          <span>{sol.cantidad_personas} pers.</span>
                          <span>{sol.email_cliente}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Canceladas */}
            {solicitudesCanceladas.length > 0 && (
              <div>
                <h2 className="font-semibold text-gray-900 mb-4 text-orange-600">
                  Canceladas ({solicitudesCanceladas.length})
                </h2>
                <div className="grid gap-4">
                  {solicitudesCanceladas.map(sol => (
                    <div key={sol.id} className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-orange-400 opacity-60">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">{sol.nombre_cliente}</h3>
                          <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">Cancelado</span>
                        </div>
                        <span className="text-sm text-gray-500">{sol.tour_titulo}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {solicitudes.length === 0 && (
              <div className="bg-white rounded-xl p-12 text-center shadow-sm">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No hay solicitudes aún</h3>
                <p className="text-gray-500">Las solicitudes de tus tours aparecerán aquí</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de Detalle de Solicitud */}
      {solicitudSeleccionada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Detalle de Solicitud</h2>
              <button 
                onClick={() => { setSolicitudSeleccionada(null); setRespuestaMensaje(""); }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6 space-y-4">
              {/* Tour seleccionado */}
              <div className="bg-orange-50 rounded-xl p-4 flex items-center gap-4">
                {solicitudSeleccionada.foto_principal ? (
                  <img 
                    src={getImageUrl(solicitudSeleccionada.foto_principal)} 
                    alt={solicitudSeleccionada.tour_titulo}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-orange-200 rounded-lg flex items-center justify-center text-2xl">
                    🏔️
                  </div>
                )}
                <div>
                  <p className="text-xs text-orange-600 font-medium">Tour solicitado</p>
                  <p className="font-semibold text-gray-900">{solicitudSeleccionada.tour_titulo}</p>
                </div>
              </div>

              {/* Datos del cliente */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400">Nombre del cliente</p>
                  <p className="font-medium text-gray-900">{solicitudSeleccionada.nombre_cliente}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="font-medium text-gray-900">{solicitudSeleccionada.email_cliente}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Teléfono</p>
                  <p className="font-medium text-gray-900">{solicitudSeleccionada.telefono || "No proporcionado"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Cantidad de personas</p>
                  <p className="font-medium text-gray-900">{solicitudSeleccionada.cantidad_personas}</p>
                </div>
              </div>

              {/* Fecha preferida */}
              {solicitudSeleccionada.fecha_preferida && (
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-blue-600">Fecha preferida</p>
                  <p className="font-medium text-gray-900">
                    {new Date(solicitudSeleccionada.fecha_preferida).toLocaleDateString("es-PE", { 
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
                    })}
                  </p>
                </div>
              )}

              {/* Mensaje del cliente */}
              {solicitudSeleccionada.mensaje && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Mensaje del cliente</p>
                  <p className="text-gray-700">{solicitudSeleccionada.mensaje}</p>
                </div>
              )}

              {/* Respuesta de la agencia */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MessageSquare className="w-4 h-4 inline mr-1" />
                  Tu respuesta al cliente
                </label>
                <textarea
                  value={respuestaMensaje}
                  onChange={(e) => setRespuestaMensaje(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                  rows={4}
                  placeholder="Escribe tu mensaje de respuesta..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Este mensaje se enviará al cliente junto con la confirmación o rechazo.
                </p>
              </div>
            </div>

            {/* Acciones */}
            <div className="p-6 border-t flex gap-3">
              <button
                onClick={() => { setSolicitudSeleccionada(null); setRespuestaMensaje(""); }}
                className="flex-1 py-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={() => enviarRespuesta(solicitudSeleccionada.id, "cancelado")}
                disabled={enviandoRespuesta}
                className="flex-1 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium disabled:opacity-50"
              >
                Rechazar Solicitud
              </button>
              <button
                onClick={() => enviarRespuesta(solicitudSeleccionada.id, "confirmado")}
                disabled={enviandoRespuesta}
                className="flex-1 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Confirmar Solicitud
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
