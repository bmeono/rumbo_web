import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { toast } from "sonner";
import moment from "moment";
import { getImageUrl } from "../../utils/imageUtils";
import "moment/locale/es";

moment.locale("es");

export default function AdminSugerencias() {
  const [sugerencias, setSugerencias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pendientes");
  const [categorias, setCategorias] = useState([]);
  const [editingSugerencia, setEditingSugerencia] = useState(null);
  const [saving, setSaving] = useState(false);
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);

  useEffect(() => {
    loadCategorias();
    loadDepartamentos();
  }, []);

  useEffect(() => {
    if (tab === "pendientes") {
      loadSugerencias();
    } else {
      loadTodas();
    }
  }, [tab]);

  async function loadCategorias() {
    try {
      const res = await api.get("/categorias/");
      setCategorias(res.data.data || []);
    } catch (err) {
      console.error("Error loading categorias:", err);
    }
  }



  async function loadDepartamentos() {
    try {
      const res = await api.get("/ubicaciones/departamentos");
      setDepartamentos(res.data.data || []);
    } catch (err) {
      console.error("Error loading departamentos:", err);
    }
  }

  async function loadProvincias(depId) {
    try {
      const res = await api.get(`/ubicaciones/departamentos/${depId}/provincias`);
      setProvincias(res.data.data || []);
    } catch (err) {
      console.error("Error loading provincias:", err);
    }
  }

  async function loadDistritos(provId) {
    try {
      const res = await api.get(`/ubicaciones/provincias/${provId}/distritos`);
      setDistritos(res.data.data || []);
    } catch (err) {
      console.error("Error loading distritos:", err);
    }
  }

  async function loadSugerencias() {
    try {
      setLoading(true);
      const res = await api.get("/sugerencias/lugar/pendientes");
      setSugerencias(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function loadTodas() {
    try {
      setLoading(true);
      const res = await api.get("/sugerencias/lugar");
      setSugerencias(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  function openEdit(sug) {
    setEditingSugerencia({ ...sug });
    if (sug.departamento_id) {
      loadProvincias(sug.departamento_id).then(() => {
        if (sug.provincia_id) {
          loadDistritos(sug.provincia_id);
        }
      });
    }
    setProvincias([]);
    setDistritos([]);
  }

  async function saveEdit() {
    if (!editingSugerencia) return;
    setSaving(true);
    try {
      await api.put(`/sugerencias/lugar/${editingSugerencia.id}`, {
        nombre: editingSugerencia.nombre,
        descripcion: editingSugerencia.descripcion,
        direccion: editingSugerencia.direccion,
        latitud: editingSugerencia.latitud,
        longitud: editingSugerencia.longitud,
        categoria_id: editingSugerencia.categoria_id,
        departamento_id: editingSugerencia.departamento_id,
        provincia_id: editingSugerencia.provincia_id,
        distrito: editingSugerencia.distrito,
      });
      toast.success("Cambios guardados");
      setEditingSugerencia(null);
      loadSugerencias();
    } catch (err) {
      toast.error("Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  async function aprobarSugerencia(id) {
    try {
      await api.post(`/sugerencias/lugar/${id}/aprobar`);
      toast.success("Sugerencia aprobada y lugar creado");
      loadSugerencias();
    } catch (err) {
      toast.error("Error al aprobar: " + (err.response?.data?.mensaje || err.message));
    }
  }

  async function rechazarSugerencia(id) {
    if (!confirm("¿Rechazar esta sugerencia?")) return;
    try {
      await api.post(`/sugerencias/lugar/${id}/rechazar`);
      toast.success("Sugerencia rechazada");
      loadSugerencias();
    } catch (err) {
      toast.error("Error al rechazar");
    }
  }

  const estadoColor = (estado) => {
    switch (estado) {
      case "pendiente": return "bg-yellow-100 text-yellow-700";
      case "aprobada": return "bg-green-100 text-green-700";
      case "rechazada": return "bg-orange-100 text-orange-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const estadoLabel = (estado) => {
    switch (estado) {
      case "pendiente": return "Pendiente";
      case "aprobada": return "Aprobada";
      case "rechazada": return "Rechazada";
      default: return estado;
    }
  };

  const formatUbigeo = (sug) => {
    const parts = [];
    if (sug.departamento_nombre) parts.push(sug.departamento_nombre);
    if (sug.provincia_nombre) parts.push(sug.provincia_nombre);
    if (sug.distrito_nombre) parts.push(sug.distrito_nombre);
    return parts.length > 0 ? parts.join(" > ") : null;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link to="/admin">
          <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Sugerencias de Lugares</h1>
          <p className="text-sm text-gray-500">
            {tab === "pendientes" ? `${sugerencias.length} pendientes` : `${sugerencias.length} en total`}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("pendientes")}
          className={`px-4 py-2 rounded-xl font-medium transition ${
            tab === "pendientes"
              ? "bg-orange-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Pendientes
        </button>
        <button
          onClick={() => setTab("todas")}
          className={`px-4 py-2 rounded-xl font-medium transition ${
            tab === "todas"
              ? "bg-orange-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Todas
        </button>
      </div>

      {/* Lista */}
      <div className="space-y-4">
        {sugerencias.map((sug) => (
          <div
            key={sug.id}
            className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
          >
            <div className="p-4 flex items-start gap-4">
              {/* Imágenes */}
              <div className="flex flex-col gap-2 flex-shrink-0">
                {sug.imagen_portada ? (
                  <img src={getImageUrl(sug.imagen_portada)} alt="" className="w-24 h-24 rounded-xl object-cover" />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-gray-100 flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                <div className="flex gap-1">
                  {sug.imagen_adicional_1 && (
                    <img src={getImageUrl(sug.imagen_adicional_1)} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  )}
                  {sug.imagen_adicional_2 && (
                    <img src={getImageUrl(sug.imagen_adicional_2)} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  )}
                </div>
              </div>

              {/* Contenido */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-semibold text-gray-900 text-lg">{sug.nombre}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${estadoColor(sug.estado)}`}>
                    {estadoLabel(sug.estado)}
                  </span>
                  {sug.categoria_nombre && (
                    <span 
                      className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: sug.categoria_color || "#F97316" }}
                    >
                      {sug.categoria_nombre}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-3">{sug.descripcion}</p>
                
                {/* Detalles */}
                <div className="space-y-1 text-sm">
                  {sug.direccion && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      <span>{sug.direccion}</span>
                    </div>
                  )}
                  
                  {formatUbigeo(sug) && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                      <span>{formatUbigeo(sug)}</span>
                    </div>
                  )}

                  {(sug.latitud || sug.longitud) && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>
                        {sug.latitud && parseFloat(sug.latitud).toFixed(6)}
                        {sug.latitud && sug.longitud && " , "}
                        {sug.longitud && parseFloat(sug.longitud).toFixed(6)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Usuario y fecha */}
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {sug.usuario_nombre || "Usuario"}
                    {sug.usuario_email && <span className="text-gray-300">({sug.usuario_email})</span>}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {sug.creado_en ? moment(sug.creado_en).format("D [de] MMMM [de] YYYY, HH:mm") : ""}
                  </span>
                </div>
              </div>

              {/* Acciones */}
              {tab === "pendientes" && (
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEdit(sug)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-xl text-sm hover:bg-blue-600 transition"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => aprobarSugerencia(sug.id)}
                    className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm hover:bg-green-600 transition"
                  >
                    Aprobar
                  </button>
                  <button
                    onClick={() => rechazarSugerencia(sug.id)}
                    className="px-4 py-2 bg-orange-500 text-white rounded-xl text-sm hover:bg-orange-600 transition"
                  >
                    Rechazar
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {sugerencias.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p>No hay sugerencias {tab === "pendientes" ? "pendientes" : ""}</p>
          </div>
        )}
      </div>

      {/* Modal de edición */}
      {editingSugerencia && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Editar Sugerencia</h2>
                <button onClick={() => setEditingSugerencia(null)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Imágenes */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Imágenes subidas por el usuario</label>
                <div className="flex gap-2 flex-wrap">
                  {[editingSugerencia.imagen_portada, editingSugerencia.imagen_adicional_1, editingSugerencia.imagen_adicional_2].map((img, i) => (
                    img ? (
                      <img key={i} src={getImageUrl(img)} alt="" className="w-28 h-28 rounded-xl object-cover border border-gray-200" />
                    ) : (
                      <div key={i} className="w-28 h-28 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 text-xs border border-gray-200">
                        Sin imagen {i + 1}
                      </div>
                    )
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del lugar</label>
                  <input
                    type="text"
                    value={editingSugerencia.nombre || ""}
                    onChange={(e) => setEditingSugerencia({ ...editingSugerencia, nombre: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                  <select
                    value={editingSugerencia.categoria_id || ""}
                    onChange={(e) => setEditingSugerencia({ ...editingSugerencia, categoria_id: e.target.value ? parseInt(e.target.value) : null })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Seleccionar categoría</option>
                    {categorias.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                  <textarea
                    value={editingSugerencia.descripcion || ""}
                    onChange={(e) => setEditingSugerencia({ ...editingSugerencia, descripcion: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dirección específica</label>
                  <input
                    type="text"
                    value={editingSugerencia.direccion || ""}
                    onChange={(e) => setEditingSugerencia({ ...editingSugerencia, direccion: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                    placeholder="Ej: Carretera a Machu Picchu km 110"
                  />
                </div>

                {/* Ubigeo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación (Departamento / Provincia / Distrito)</label>
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={editingSugerencia.departamento_id || ""}
                      onChange={(e) => {
                        setEditingSugerencia({ ...editingSugerencia, departamento_id: e.target.value ? parseInt(e.target.value) : null, provincia_id: null, distrito: null });
                        if (e.target.value) loadProvincias(e.target.value);
                        setProvincias([]);
                        setDistritos([]);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm"
                    >
                      <option value="">Departamento</option>
                      {departamentos.map(d => (
                        <option key={d.id} value={d.id}>{d.nombre}</option>
                      ))}
                    </select>
                    <select
                      value={editingSugerencia.provincia_id || ""}
                      onChange={(e) => {
                        setEditingSugerencia({ ...editingSugerencia, provincia_id: e.target.value ? parseInt(e.target.value) : null, distrito: null });
                        if (e.target.value) loadDistritos(e.target.value);
                        setDistritos([]);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm"
                      disabled={!editingSugerencia.departamento_id}
                    >
                      <option value="">Provincia</option>
                      {provincias.map(p => (
                        <option key={p.id} value={p.id}>{p.nombre}</option>
                      ))}
                    </select>
                    <select
                      value={editingSugerencia.distrito || ""}
                      onChange={(e) => setEditingSugerencia({ ...editingSugerencia, distrito: e.target.value ? parseInt(e.target.value) : null })}
                      className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm"
                      disabled={!editingSugerencia.provincia_id}
                    >
                      <option value="">Distrito</option>
                      {distritos.map(d => (
                        <option key={d.id} value={d.id}>{d.nombre}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Latitud</label>
                    <input
                      type="number"
                      step="any"
                      value={editingSugerencia.latitud || ""}
                      onChange={(e) => setEditingSugerencia({ ...editingSugerencia, latitud: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                      placeholder="-13.163141"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Longitud</label>
                    <input
                      type="number"
                      step="any"
                      value={editingSugerencia.longitud || ""}
                      onChange={(e) => setEditingSugerencia({ ...editingSugerencia, longitud: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
                      placeholder="-72.545005"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setEditingSugerencia(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveEdit}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition disabled:opacity-50"
                >
                  {saving ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
