// ============================================================
//  src/pages/tours/TourForm.jsx
// ============================================================
import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Image, MapPin, Users, DollarSign, Clock, Car, Upload, X, Plus, Check, Bus, Star, Search, Info } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const VEHICULOS = [
  { value: "auto", label: "Auto", icon: "🚗", capacidad: "1-4" },
  { value: "minivan", label: "Minivan", icon: "🚐", capacidad: "5-8" },
  { value: "combi", label: "Combi", icon: "🚌", capacidad: "9-15" },
  { value: "bus", label: "Bus", icon: "🚌", capacidad: "16+" },
];

const SERVICIOS_COMUNES = [
  { value: "transporte", label: "Transporte" },
  { value: "guia", label: "Guía profesional" },
  { value: "entrada", label: "Entradas" },
  { value: "almuerzo", label: "Almuerzo" },
  { value: "desayuno", label: "Desayuno" },
  { value: "cena", label: "Cena" },
  { value: "hotel", label: "Hospedaje" },
  { value: "seguro", label: "Seguro" },
];

export default function TourForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lugares, setLugares] = useState([]);
  const [talleres, setTalleres] = useState([]);
  const [lugaresSeleccionados, setLugaresSeleccionados] = useState([]);
  const [talleresSeleccionados, setTalleresSeleccionados] = useState([]);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [tipoFilter, setTipoFilter] = useState("lugar");
  const [showSelector, setShowSelector] = useState(false);

  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    descripcion_corta: "",
    duracion_dias: 1,
    duracion_horas: "",
    personas_minimas: 1,
    personas_maximas: 15,
    tipo_vehiculo: "minivan",
    modalidad: "libre",
    minimo_participantes: 0,
    precio_unitario: "",
    precio_grupo: "",
    moneda: "PEN",
    servicios_incluidos: [],
    servicios_no_incluidos: "",
    foto_principal: "",
    foto_adicional_1: "",
    foto_adicional_2: "",
    punto_encuentro: "",
    latitud: "",
    longitud: "",
    hora_salida: "",
    frecuencia: "diario",
    observaciones: "",
  });

  const fileInputPrincipal = useRef(null);
  const fileInput1 = useRef(null);
  const fileInput2 = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get("/lugares/?limite=200"),
      api.get("/talleres/?limite=200"),
    ]).then(([lugRes, talRes]) => {
      setLugares(lugRes.data.data || []);
      setTalleres(talRes.data.data || []);
    }).catch(console.error);
    
    if (isEditing) cargarTour();
  }, [id]);

  async function cargarTour() {
    try {
      const res = await api.get(`/tours/${id}`);
      const tour = res.data.data;

      let lugaresInc = [];
      try {
        lugaresInc = tour.lugares_incluidos ? JSON.parse(tour.lugares_incluidos) : [];
      } catch (e) {}

      let serviciosInc = [];
      try {
        serviciosInc = tour.servicios_incluidos ? JSON.parse(tour.servicios_incluidos) : [];
      } catch (e) {}

      const lugaresSel = lugaresInc.filter(l => typeof l === 'number' && l > 1000).map(id => lugares.find(l => l.id === id)).filter(Boolean);
      const talleresSel = lugaresInc.filter(l => typeof l === 'string').map(t => ({ id: t, nombre: t, tipo: 'taller' }));

      setLugaresSeleccionados(lugaresSel);
      setTalleresSeleccionados(talleresSel);

      setForm({
        titulo: tour.titulo || "",
        descripcion: tour.descripcion || "",
        descripcion_corta: tour.descripcion_corta || "",
        duracion_dias: tour.duracion_dias || 1,
        duracion_horas: tour.duracion_horas || "",
        personas_minimas: tour.personas_minimas || 1,
        personas_maximas: tour.personas_maximas || 15,
        tipo_vehiculo: tour.tipo_vehiculo || "minivan",
        modalidad: tour.modalidad || "libre",
        minimo_participantes: tour.minimo_participantes || 0,
        precio_unitario: tour.precio_unitario || "",
        precio_grupo: tour.precio_grupo || "",
        moneda: tour.moneda || "PEN",
        servicios_incluidos: serviciosInc,
        servicios_no_incluidos: tour.servicios_no_incluidos || "",
        foto_principal: tour.foto_principal || "",
        foto_adicional_1: tour.foto_adicional_1 || "",
        foto_adicional_2: tour.foto_adicional_2 || "",
        punto_encuentro: tour.punto_encuentro || "",
        latitud: tour.latitud || "",
        longitud: tour.longitud || "",
        hora_salida: tour.hora_salida || "",
        frecuencia: tour.frecuencia || "diario",
        observaciones: tour.observaciones || "",
      });
    } catch (err) {
      console.error("Error cargando tour:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function toggleServicio(servicio) {
    setForm(prev => ({
      ...prev,
      servicios_incluidos: prev.servicios_incluidos.includes(servicio)
        ? prev.servicios_incluidos.filter(s => s !== servicio)
        : [...prev.servicios_incluidos, servicio]
    }));
  }

  function agregarLugar(lugar) {
    if (!lugaresSeleccionados.find(l => l.id === lugar.id)) {
      setLugaresSeleccionados([...lugaresSeleccionados, lugar]);
    }
    setSearchTerm("");
  }

  function agregarTaller(taller) {
    if (!talleresSeleccionados.find(t => t.id === taller.id)) {
      setTalleresSeleccionados([...talleresSeleccionados, taller]);
    }
    setSearchTerm("");
  }

  function removerLugar(id) {
    setLugaresSeleccionados(lugaresSeleccionados.filter(l => l.id !== id));
  }

  function removerTaller(id) {
    setTalleresSeleccionados(talleresSeleccionados.filter(t => t.id !== id));
  }

  const filteredLugares = lugares.filter(l => {
    if (!searchTerm) return true;
    return l.nombre?.toLowerCase().includes(searchTerm.toLowerCase());
  }).filter(l => !lugaresSeleccionados.find(s => s.id === l.id));

  const filteredTalleres = talleres.filter(t => {
    if (!searchTerm) return true;
    return t.nombre?.toLowerCase().includes(searchTerm.toLowerCase());
  }).filter(t => !talleresSeleccionados.find(s => s.id === t.id));

  async function handleImageUpload(file, fieldName) {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      const res = await api.post("/upload/tours", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm(prev => ({ ...prev, [fieldName]: res.data.data.url }));
    } catch (err) {
      alert("Error al subir imagen");
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(e, fieldName) {
    const file = e.target.files[0];
    if (file) handleImageUpload(file, fieldName);
  }

  function removeImage(fieldName) {
    setForm(prev => ({ ...prev, [fieldName]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.titulo.trim()) {
      alert("El título es obligatorio");
      return;
    }

    setSaving(true);
    try {
      const lugaresIds = lugaresSeleccionados.map(l => l.id);
      const talleresNombres = talleresSeleccionados.map(t => t.nombre || t.id);
      const lugares_incluidos = [...lugaresIds, ...talleresNombres];

      const data = {
        titulo: form.titulo,
        descripcion: form.descripcion,
        descripcion_corta: form.descripcion_corta,
        lugares_incluidos: lugares_incluidos.length > 0 ? JSON.stringify(lugares_incluidos) : null,
        duracion_dias: parseInt(form.duracion_dias),
        duracion_horas: form.duracion_horas ? parseInt(form.duracion_horas) : null,
        personas_minimas: parseInt(form.personas_minimas),
        personas_maximas: parseInt(form.personas_maximas),
        tipo_vehiculo: form.tipo_vehiculo,
        modalidad: form.modalidad,
        minimo_participantes: form.modalidad === "minimo" ? parseInt(form.minimo_participantes) : 0,
        precio_unitario: form.precio_unitario ? parseFloat(form.precio_unitario) : null,
        precio_grupo: form.precio_grupo ? parseFloat(form.precio_grupo) : null,
        moneda: form.moneda,
        servicios_incluidos: form.servicios_incluidos.length > 0 ? JSON.stringify(form.servicios_incluidos) : null,
        servicios_no_incluidos: form.servicios_no_incluidos || null,
        foto_principal: form.foto_principal || null,
        foto_adicional_1: form.foto_adicional_1 || null,
        foto_adicional_2: form.foto_adicional_2 || null,
        punto_encuentro: form.punto_encuentro || null,
        latitud: form.latitud ? parseFloat(form.latitud) : null,
        longitud: form.longitud ? parseFloat(form.longitud) : null,
        hora_salida: form.hora_salida || null,
        frecuencia: form.frecuencia || null,
        observaciones: form.observaciones || null,
      };

      if (isEditing) {
        await api.put(`/tours/${id}`, data);
      } else {
        await api.post("/tours/", data);
      }
      navigate("/mi-agencia/tours");
    } catch (err) {
      alert("Error al guardar: " + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  const totalSeleccionados = lugaresSeleccionados.length + talleresSeleccionados.length;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <button onClick={() => navigate("/mi-agencia/tours")} className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500 transition">
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Volver a mis tours</span>
            <span className="sm:hidden">Volver</span>
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">
          {isEditing ? "Editar Tour" : "Crear Nuevo Tour"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Información del Tour</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Título del Tour *</label>
                <input type="text" name="titulo" value={form.titulo} onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                  placeholder="Ej: Tour a Machu Picchu Full Day" required />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción Corta</label>
                <input type="text" name="descripcion_corta" value={form.descripcion_corta} onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                  placeholder="Resumen breve para tarjetas" maxLength={500} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción Completa</label>
                <textarea name="descripcion" value={form.descripcion} onChange={handleChange}
                  rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                  placeholder="Describe el tour en detalle..." />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duración (días)</label>
                <input type="number" name="duracion_dias" value={form.duracion_dias} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" min={1} max={30} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duración (horas)</label>
                <input type="number" name="duracion_horas" value={form.duracion_horas} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="Ej: 10" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hora de Salida</label>
                <input type="text" name="hora_salida" value={form.hora_salida} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="05:00 AM" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Frecuencia</label>
                <select name="frecuencia" value={form.frecuencia} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500">
                  <option value="diario">Diario</option>
                  <option value="semanal">Semanal</option>
                  <option value="quincenal">Quincenal</option>
                  <option value="mensual">Mensual</option>
                  <option value="bajo_demanda">Bajo demanda</option>
                </select>
              </div>
            </div>
          </div>

          {/* Lugares y Talleres Incluidos */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-orange-500" />
                Lugares y Talleres Incluidos
              </h2>
              <button type="button" onClick={() => setShowSelector(!showSelector)}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 text-sm font-medium flex items-center gap-2">
                <Plus className="w-4 h-4" />
                {showSelector ? "Cerrar" : "Agregar"}
              </button>
            </div>

            {/* Selector de lugares/talleres */}
            {showSelector && (
              <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex gap-2 mb-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar lugares o talleres..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" />
                  </div>
                </div>

                <div className="flex gap-2 mb-4">
                  <button type="button" onClick={() => setTipoFilter("lugar")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      tipoFilter === "lugar" ? "bg-orange-500 text-white" : "bg-white text-gray-600 border"
                    }`}>
                    <MapPin className="w-4 h-4 inline mr-1" /> Lugares
                  </button>
                  <button type="button" onClick={() => setTipoFilter("taller")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      tipoFilter === "taller" ? "bg-purple-500 text-white" : "bg-white text-gray-600 border"
                    }`}>
                    <Star className="w-4 h-4 inline mr-1" /> Talleres
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2">
                  {tipoFilter === "lugar" ? (
                    filteredLugares.length === 0 ? (
                      <p className="text-center text-gray-500 py-4">No hay lugares disponibles</p>
                    ) : (
                      filteredLugares.slice(0, 10).map(l => (
                        <div key={l.id} className="flex items-center gap-3 p-2 bg-white rounded-lg hover:bg-orange-50">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            {l.imagen_portada ? (
                              <img src={getImageUrl(l.imagen_portada)} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center"><MapPin className="w-5 h-5 text-gray-400" /></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 text-sm truncate">{l.nombre}</p>
                            <p className="text-xs text-gray-500">{l.departamento || l.distrito}</p>
                          </div>
                          <button type="button" onClick={() => agregarLugar(l)}
                            className="px-3 py-1 bg-orange-500 text-white text-xs rounded-lg hover:bg-orange-600">
                            + Agregar
                          </button>
                        </div>
                      ))
                    )
                  ) : (
                    filteredTalleres.length === 0 ? (
                      <p className="text-center text-gray-500 py-4">No hay talleres disponibles</p>
                    ) : (
                      filteredTalleres.slice(0, 10).map(t => (
                        <div key={t.id} className="flex items-center gap-3 p-2 bg-white rounded-lg hover:bg-purple-50">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            {t.imagen_portada ? (
                              <img src={getImageUrl(t.imagen_portada)} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center"><Star className="w-5 h-5 text-gray-400" /></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 text-sm truncate">{t.nombre}</p>
                            <p className="text-xs text-gray-500">{t.lugar_nombre || t.departamento}</p>
                          </div>
                          <button type="button" onClick={() => agregarTaller(t)}
                            className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600">
                            + Agregar
                          </button>
                        </div>
                      ))
                    )
                  )}
                </div>
              </div>
            )}

            {/* Lista de seleccionados */}
            {totalSeleccionados === 0 ? (
              <p className="text-gray-500 text-center py-4">No hay lugares o talleres seleccionados</p>
            ) : (
              <div className="space-y-2">
                {/* Lugares */}
                {lugaresSeleccionados.map(l => (
                  <div key={`l-${l.id}`} className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {l.imagen_portada ? (
                        <img src={getImageUrl(l.imagen_portada)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><MapPin className="w-5 h-5 text-orange-400" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{l.nombre}</p>
                      <p className="text-xs text-gray-500">📍 {l.departamento || l.distrito}</p>
                    </div>
                    <button type="button" onClick={() => removerLugar(l.id)}
                      className="w-6 h-6 rounded-full hover:bg-orange-100 flex items-center justify-center text-orange-500">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {/* Talleres */}
                {talleresSeleccionados.map(t => (
                  <div key={`t-${t.id}`} className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {t.imagen_portada ? (
                        <img src={getImageUrl(t.imagen_portada)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Star className="w-5 h-5 text-purple-400" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{t.nombre}</p>
                      <p className="text-xs text-gray-500">⭐ {t.lugar_nombre || "Taller"}</p>
                    </div>
                    <button type="button" onClick={() => removerTaller(t.id)}
                      className="w-6 h-6 rounded-full hover:bg-orange-100 flex items-center justify-center text-orange-500">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Capacidad y vehículo */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
              Capacidad y Vehículo
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mínimas</label>
                <input type="number" name="personas_minimas" value={form.personas_minimas} onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm" min={1} max={50} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Máximas</label>
                <input type="number" name="personas_maximas" value={form.personas_maximas} onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm" min={1} max={50} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2 sm:mb-3">Tipo de Vehículo</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                  {VEHICULOS.map(v => (
                    <button key={v.value} type="button" onClick={() => setForm(prev => ({ ...prev, tipo_vehiculo: v.value }))}
                      className={`p-2 sm:p-3 rounded-lg border-2 transition text-center ${
                        form.tipo_vehiculo === v.value ? "border-orange-500 bg-orange-50" : "border-gray-200 hover:border-gray-300"
                      }`}>
                      <span className="text-xl sm:text-2xl block mb-1">{v.icon}</span>
                      <span className="text-xs sm:text-sm font-medium block">{v.label}</span>
                      <span className="text-xs text-gray-500 hidden sm:block">{v.capacidad} pers.</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Modalidad del Tour */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
              <Info className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
              Modalidad del Tour
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, modalidad: "minimo" }))}
                    className={`p-4 rounded-xl border-2 transition text-left ${
                      form.modalidad === "minimo"
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        form.modalidad === "minimo" ? "bg-orange-500 text-white" : "bg-gray-100"
                      }`}>
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Con mínimo</p>
                        <p className="text-xs text-gray-500">Requiere alcanzar un número mínimo de participantes para cerrar</p>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, modalidad: "libre" }))}
                    className={`p-4 rounded-xl border-2 transition text-left ${
                      form.modalidad === "libre"
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        form.modalidad === "libre" ? "bg-orange-500 text-white" : "bg-gray-100"
                      }`}>
                        <Check className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Libre</p>
                        <p className="text-xs text-gray-500">Abierto a todos, puedes cerrarlo cuando quieras</p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
              
              {form.modalidad === "minimo" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mínimo de participantes</label>
                  <input
                    type="number"
                    name="minimo_participantes"
                    value={form.minimo_participantes}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
                    min={1}
                    max={form.personas_maximas}
                    placeholder="Ej: 6"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    El tour no podrá cerrarse hasta alcanzar este número de participantes
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Precios */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
              <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
              Precios
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
                <select name="moneda" value={form.moneda} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500">
                  <option value="PEN">S/ PEN</option>
                  <option value="USD">$ USD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Precio por Persona</label>
                <input type="number" name="precio_unitario" value={form.precio_unitario} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="0.00" step="0.01" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Precio por Grupo</label>
                <input type="number" name="precio_grupo" value={form.precio_grupo} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="0.00" step="0.01" />
              </div>
            </div>
          </div>

          {/* Servicios incluidos */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Servicios Incluidos</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {SERVICIOS_COMUNES.map(servicio => (
                <label key={servicio.value}
                  className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition ${
                    form.servicios_incluidos.includes(servicio.value) ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300"
                  }`}>
                  <input type="checkbox" checked={form.servicios_incluidos.includes(servicio.value)}
                    onChange={() => toggleServicio(servicio.value)} className="hidden" />
                  {form.servicios_incluidos.includes(servicio.value) ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Plus className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-sm">{servicio.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Servicios No Incluidos</label>
              <textarea name="servicios_no_incluidos" value={form.servicios_no_incluidos} onChange={handleChange}
                rows={2} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                placeholder="Ej: Bebidas, propinas..." />
            </div>
          </div>

          {/* Fotos */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Image className="w-5 h-5 text-orange-500" />
              Fotos del Tour (máx. 3)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Foto Principal</label>
                {form.foto_principal ? (
                  <div className="relative">
                    <img src={getImageUrl(form.foto_principal)} alt="Principal" className="h-40 w-full object-cover rounded-lg" />
                    <button type="button" onClick={() => removeImage("foto_principal")} className="absolute top-2 right-2 bg-orange-500 text-white p-1 rounded-full">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div onClick={() => fileInputPrincipal.current?.click()}
                    className="h-40 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-500">Subir imagen</span>
                  </div>
                )}
                <input type="file" ref={fileInputPrincipal} onChange={(e) => handleFileChange(e, "foto_principal")} accept="image/*" className="hidden" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Foto Adicional 1</label>
                {form.foto_adicional_1 ? (
                  <div className="relative">
                    <img src={getImageUrl(form.foto_adicional_1)} alt="Adicional 1" className="h-40 w-full object-cover rounded-lg" />
                    <button type="button" onClick={() => removeImage("foto_adicional_1")} className="absolute top-2 right-2 bg-orange-500 text-white p-1 rounded-full">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div onClick={() => fileInput1.current?.click()}
                    className="h-40 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50">
                    <Plus className="w-6 h-6 text-gray-400 mb-1" />
                    <span className="text-xs text-gray-500">Agregar</span>
                  </div>
                )}
                <input type="file" ref={fileInput1} onChange={(e) => handleFileChange(e, "foto_adicional_1")} accept="image/*" className="hidden" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Foto Adicional 2</label>
                {form.foto_adicional_2 ? (
                  <div className="relative">
                    <img src={getImageUrl(form.foto_adicional_2)} alt="Adicional 2" className="h-40 w-full object-cover rounded-lg" />
                    <button type="button" onClick={() => removeImage("foto_adicional_2")} className="absolute top-2 right-2 bg-orange-500 text-white p-1 rounded-full">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div onClick={() => fileInput2.current?.click()}
                    className="h-40 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50">
                    <Plus className="w-6 h-6 text-gray-400 mb-1" />
                    <span className="text-xs text-gray-500">Agregar</span>
                  </div>
                )}
                <input type="file" ref={fileInput2} onChange={(e) => handleFileChange(e, "foto_adicional_2")} accept="image/*" className="hidden" />
              </div>
            </div>
            {uploading && (
              <div className="flex items-center gap-2 text-sm text-orange-500 mt-4">
                <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                Subiendo imagen...
              </div>
            )}
          </div>

          {/* Punto de encuentro */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Punto de Encuentro</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                <input type="text" name="punto_encuentro" value={form.punto_encuentro} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500"
                  placeholder="Av. El Sol 123, Cusco Centro" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Latitud</label>
                <input type="text" name="latitud" value={form.latitud} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="-13.5319" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Longitud</label>
                <input type="text" name="longitud" value={form.longitud} onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="-71.9675" />
              </div>
            </div>
          </div>

          {/* Observaciones */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Observaciones</h2>
            <textarea name="observaciones" value={form.observaciones} onChange={handleChange}
              rows={3} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
              placeholder="Recomendaciones, qué llevar, nivel de dificultad..." />
          </div>

          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => navigate("/mi-agencia/tours")}
              className="px-6 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
              Cancelar
            </button>
            <button type="submit" disabled={saving}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50">
              {saving ? "Guardando..." : isEditing ? "Actualizar Tour" : "Crear Tour"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
