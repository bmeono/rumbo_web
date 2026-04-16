import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Image, MapPin, Calendar, Globe, Upload, X, Plus } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const MESES = [
  { num: 1, nombre: "Enero" },
  { num: 2, nombre: "Febrero" },
  { num: 3, nombre: "Marzo" },
  { num: 4, nombre: "Abril" },
  { num: 5, nombre: "Mayo" },
  { num: 6, nombre: "Junio" },
  { num: 7, nombre: "Julio" },
  { num: 8, nombre: "Agosto" },
  { num: 9, nombre: "Septiembre" },
  { num: 10, nombre: "Octubre" },
  { num: 11, nombre: "Noviembre" },
  { num: 12, nombre: "Diciembre" },
];

const TIPOS = [
  { value: "cultural", label: "Cultural", emoji: "🎭" },
  { value: "religious", label: "Religioso", emoji: "⛪" },
  { value: "gastronomic", label: "Gastronómico", emoji: "🍽️" },
  { value: "folkloric", label: "Folklórico", emoji: "💃" },
];

export default function FestivalForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    tipo: "cultural",
    mes: 6,
    anio: 2024,
    duracion_dias: 1,
    departamento_id: "",
    provincia_id: "",
    distrito_id: "",
    latitud: "",
    longitud: "",
    fuente: "",
    observaciones: "",
    foto_principal: "",
    foto_adicional_1: "",
    foto_adicional_2: "",
  });

  const fileInputPrincipal = useRef(null);
  const fileInput1 = useRef(null);
  const fileInput2 = useRef(null);

  useEffect(() => {
    cargarDepartamentos();
    if (isEditing) cargarFestival();
  }, [id]);

  async function cargarDepartamentos() {
    try {
      const res = await api.get("/ubicaciones/departamentos");
      setDepartamentos(res.data.data || []);
    } catch (err) {
      console.error("Error cargando departamentos:", err);
    }
  }

  async function cargarProvincias(deptoId) {
    try {
      const res = await api.get(`/ubicaciones/provincias?departamento_id=${deptoId}`);
      setProvincias(res.data.data || []);
    } catch (err) {
      console.error("Error cargando provincias:", err);
    }
  }

  async function cargarDistritos(provId) {
    try {
      const res = await api.get(`/ubicaciones/distritos?provincia_id=${provId}`);
      setDistritos(res.data.data || []);
    } catch (err) {
      console.error("Error cargando distritos:", err);
    }
  }

  async function cargarFestival() {
    try {
      const res = await api.get(`/festivales/${id}`);
      const fest = res.data.data;
      
      let fotosAdicionales = [];
      try {
        fotosAdicionales = fest.fotos_adicionales ? JSON.parse(fest.fotos_adicionales) : [];
      } catch (e) {
        console.error("Error parsing fotos_adicionales:", e);
      }
      
      setForm({
        nombre: fest.nombre || "",
        descripcion: fest.descripcion || "",
        tipo: fest.tipo || "cultural",
        mes: fest.mes || 6,
        anio: fest.anio || 2024,
        duracion_dias: fest.duracion_dias || 1,
        departamento_id: fest.departamento_id || "",
        provincia_id: fest.provincia_id || "",
        distrito_id: fest.distrito_id || "",
        latitud: fest.latitud || "",
        longitud: fest.longitud || "",
        fuente: fest.fuente || "",
        observaciones: fest.observaciones || "",
        foto_principal: fest.foto_principal || "",
        foto_adicional_1: fotosAdicionales[0] || "",
        foto_adicional_2: fotosAdicionales[1] || "",
      });

      if (fest.departamento_id) await cargarProvincias(fest.departamento_id);
      if (fest.provincia_id) await cargarDistritos(fest.provincia_id);
    } catch (err) {
      console.error("Error cargando festival:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));

    if (name === "departamento_id") {
      setForm(prev => ({ ...prev, provincia_id: "", distrito_id: "" }));
      setProvincias([]);
      setDistritos([]);
      if (value) cargarProvincias(value);
    }
    if (name === "provincia_id") {
      setForm(prev => ({ ...prev, distrito_id: "" }));
      setDistritos([]);
      if (value) cargarDistritos(value);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nombre.trim()) {
      alert("El nombre es obligatorio");
      return;
    }

    setSaving(true);
    try {
      const fotosAdicionales = [form.foto_adicional_1, form.foto_adicional_2].filter(f => f);
      
      const data = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        tipo: form.tipo,
        mes: parseInt(form.mes),
        anio: parseInt(form.anio),
        duracion_dias: parseInt(form.duracion_dias),
        distrito_id: form.distrito_id || null,
        latitud: form.latitud ? parseFloat(form.latitud) : null,
        longitud: form.longitud ? parseFloat(form.longitud) : null,
        fuente: form.fuente,
        observaciones: form.observaciones,
        foto_principal: form.foto_principal,
        fotos_adicionales: fotosAdicionales.length > 0 ? JSON.stringify(fotosAdicionales) : null,
      };

      if (isEditing) {
        await api.put(`/festivales/${id}`, data);
      } else {
        await api.post("/festivales/", data);
      }
      navigate("/festivales");
    } catch (err) {
      alert("Error al guardar: " + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(file, fieldName) {
    if (!file) return;
    
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      
      const res = await api.post("/upload/festivales", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      setForm(prev => ({ ...prev, [fieldName]: res.data.data.url }));
    } catch (err) {
      console.error("Error uploading image:", err);
      alert("Error al subir imagen");
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(e, fieldName) {
    const file = e.target.files[0];
    if (file) {
      handleImageUpload(file, fieldName);
    }
  }

  function removeImage(fieldName) {
    setForm(prev => ({ ...prev, [fieldName]: "" }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 lg:px-8 py-4">
          <button 
            onClick={() => navigate("/festivales")}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500 transition"
          >
            <ChevronLeft className="w-5 h-5" />
            Volver
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {isEditing ? "Editar Festival" : "Nuevo Festival"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Información General</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="Nombre del festival"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  name="descripcion"
                  value={form.descripcion}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                  placeholder="Describe el festival..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                <select
                  name="tipo"
                  value={form.tipo}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  {TIPOS.map(t => (
                    <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Año</label>
                <input
                  type="number"
                  name="anio"
                  value={form.anio}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  min={2020}
                  max={2030}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mes</label>
                <select
                  name="mes"
                  value={form.mes}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  {MESES.map(m => (
                    <option key={m.num} value={m.num}>{m.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duración (días)</label>
                <input
                  type="number"
                  name="duracion_dias"
                  value={form.duracion_dias}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  min={1}
                  max={365}
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-500" />
              Ubicación
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Departamento</label>
                <select
                  name="departamento_id"
                  value={form.departamento_id}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="">Seleccionar</option>
                  {departamentos.map(d => (
                    <option key={d.id} value={d.id}>{d.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Provincia</label>
                <select
                  name="provincia_id"
                  value={form.provincia_id}
                  onChange={handleChange}
                  disabled={!form.departamento_id}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100"
                >
                  <option value="">Seleccionar</option>
                  {provincias.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Distrito</label>
                <select
                  name="distrito_id"
                  value={form.distrito_id}
                  onChange={handleChange}
                  disabled={!form.provincia_id}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100"
                >
                  <option value="">Seleccionar</option>
                  {distritos.map(d => (
                    <option key={d.id} value={d.id}>{d.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Latitud</label>
                <input
                  type="text"
                  name="latitud"
                  value={form.latitud}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="-13.5319"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Longitud</label>
                <input
                  type="text"
                  name="longitud"
                  value={form.longitud}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="-71.9675"
                />
              </div>
            </div>
          </div>

          {/* Media & Source */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Image className="w-5 h-5 text-orange-500" />
              Multimedia
            </h2>
            <div className="space-y-6">
              {/* Foto Principal */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Foto Principal</label>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    {form.foto_principal ? (
                      <div className="relative">
                        <img 
                          src={getImageUrl(form.foto_principal)} 
                          alt="Principal"
                          className="h-40 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage("foto_principal")}
                          className="absolute top-2 right-2 bg-orange-500 text-white p-1 rounded-full hover:bg-orange-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputPrincipal.current?.click()}
                        className="h-40 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition"
                      >
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">Subir imagen</span>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={fileInputPrincipal}
                      onChange={(e) => handleFileChange(e, "foto_principal")}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Fotos Adicionales */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fotos Adicionales (máx. 2)</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Foto Adicional 1 */}
                  <div>
                    {form.foto_adicional_1 ? (
                      <div className="relative">
                        <img 
                          src={getImageUrl(form.foto_adicional_1)} 
                          alt="Adicional 1"
                          className="h-32 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage("foto_adicional_1")}
                          className="absolute top-2 right-2 bg-orange-500 text-white p-1 rounded-full hover:bg-orange-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInput1.current?.click()}
                        className="h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition"
                      >
                        <Plus className="w-6 h-6 text-gray-400 mb-1" />
                        <span className="text-xs text-gray-500">Agregar foto</span>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={fileInput1}
                      onChange={(e) => handleFileChange(e, "foto_adicional_1")}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>

                  {/* Foto Adicional 2 */}
                  <div>
                    {form.foto_adicional_2 ? (
                      <div className="relative">
                        <img 
                          src={getImageUrl(form.foto_adicional_2)} 
                          alt="Adicional 2"
                          className="h-32 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage("foto_adicional_2")}
                          className="absolute top-2 right-2 bg-orange-500 text-white p-1 rounded-full hover:bg-orange-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInput2.current?.click()}
                        className="h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition"
                      >
                        <Plus className="w-6 h-6 text-gray-400 mb-1" />
                        <span className="text-xs text-gray-500">Agregar foto</span>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={fileInput2}
                      onChange={(e) => handleFileChange(e, "foto_adicional_2")}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {uploading && (
                <div className="flex items-center gap-2 text-sm text-orange-500">
                  <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                  Subiendo imagen...
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  Fuente
                </label>
                <input
                  type="text"
                  name="fuente"
                  value={form.fuente}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                <textarea
                  name="observaciones"
                  value={form.observaciones}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                  placeholder="Información adicional..."
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate("/festivales")}
              className="px-6 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition disabled:opacity-50"
            >
              {saving ? "Guardando..." : isEditing ? "Actualizar" : "Crear Festival"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
