import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";
import { useAuth } from "../../context/AuthContext";
import { CategoryIcon } from "../../components/ui/CategoryIcon";

export default function LugarForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const portadaRef = useRef(null);
  const img1Ref = useRef(null);
  const img2Ref = useRef(null);
  const img3Ref = useRef(null);
  
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);
  const [catsSeleccionadas, setCatsSeleccionadas] = useState([]);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    direccion: "",
    latitud: "",
    longitud: "",
    imagen_portada: "",
    imagen_adicional_1: "",
    imagen_adicional_2: "",
    imagen_1: "",
    imagen_2: "",
    imagen_3: "",
    departamento_id: "",
    provincia_id: "",
    distrito_id: "",
    horario: "",
    telefono: "",
    sitio_web: "",
    precio_aprox: "",
    categoria_id: "",
  });

  const isAdmin = usuario?.rol === "admin";
  const canEdit = id && isAdmin;

  useEffect(() => {
    Promise.all([
      api.get("/categorias/"),
      api.get("/ubicaciones/departamentos"),
    ]).then(([catRes, depRes]) => {
      setCategorias(catRes.data.data || []);
      setDepartamentos(depRes.data.data || []);
    });
  }, []);

  useEffect(() => {
    if (id) {
      api.get(`/lugares/${id}`).then((res) => {
        const l = res.data.data;
        setForm({
          nombre: l.nombre || "",
          descripcion: l.descripcion || "",
          direccion: l.direccion || "",
          latitud: l.latitud || "",
          longitud: l.longitud || "",
          imagen_portada: l.imagen_portada || "",
          imagen_adicional_1: l.imagen_adicional_1 || "",
          imagen_adicional_2: l.imagen_adicional_2 || "",
          departamento_id: l.departamento_id || "",
          provincia_id: l.provincia_id || "",
          distrito_id: l.distrito_id || "",
          horario: l.horario || "",
          telefono: l.telefono || "",
          sitio_web: l.sitio_web || "",
          precio_aprox: l.precio_aprox || "",
        });
        if (l.categorias) {
          setCatsSeleccionadas(l.categorias.map((c) => c.id));
        }
        if (l.departamento_id) {
          loadProvincias(l.departamento_id).then(() => {
            if (l.provincia_id) {
              loadDistritos(l.provincia_id);
            }
          });
        }
      });
    }
  }, [id]);

  useEffect(() => {
    if (form.departamento_id) {
      loadProvincias(form.departamento_id);
    } else {
      setProvincias([]);
      setDistritos([]);
      setForm((f) => ({ ...f, provincia_id: "", distrito_id: "" }));
    }
  }, [form.departamento_id]);

  useEffect(() => {
    if (form.provincia_id) {
      loadDistritos(form.provincia_id);
    } else {
      setDistritos([]);
      setForm((f) => ({ ...f, distrito_id: "" }));
    }
  }, [form.provincia_id]);

  async function loadProvincias(depId) {
    try {
      const res = await api.get(`/ubicaciones/departamentos/${depId}/provincias`);
      setProvincias(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    }
  }

  async function loadDistritos(provId) {
    try {
      const res = await api.get(`/ubicaciones/provincias/${provId}/distritos`);
      setDistritos(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    }
  }

  async function handleImageUpload(e, field) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      const res = await api.post("/upload/lugares", formData);
      if (res.data.ok) {
        setForm((prev) => ({ ...prev, [field]: res.data.data.url }));
      } else {
        alert(res.data.mensaje || "Error al subir imagen");
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert(err.response?.data?.mensaje || "Error al subir imagen");
    } finally {
      setUploading(false);
    }
  }

  function toggleCat(catId) {
    setCatsSeleccionadas((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await api.put(`/lugares/${id}`, {
          ...form,
          categorias: catsSeleccionadas,
          distrito_id: form.distrito_id ? parseInt(form.distrito_id) : null,
        });
      } else {
        if (isAdmin) {
          await api.post("/lugares/", {
            ...form,
            categorias: catsSeleccionadas,
            distrito_id: form.distrito_id ? parseInt(form.distrito_id) : null,
          });
        } else {
          await api.post("/sugerencias/lugar", {
            nombre: form.nombre,
            descripcion: form.descripcion,
            direccion: form.direccion,
            latitud: form.latitud,
            longitud: form.longitud,
            departamento_id: form.departamento_id || null,
            provincia_id: form.provincia_id || null,
            distrito: form.distrito_id || null,
            imagen_1: form.imagen_1 || null,
            imagen_2: form.imagen_2 || null,
            imagen_3: form.imagen_3 || null,
            categoria_id: form.categoria_id || null,
          });
        }
      }
      navigate(isAdmin ? "/admin/lugares" : "/mis-descubrimientos");
    } catch (err) {
      console.error("Error:", err);
      alert(err.response?.data?.mensaje || "Error al guardar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {id 
            ? (canEdit ? "Editar Lugar" : "Ver Lugar") 
            : isAdmin 
              ? "Agregar Lugar" 
              : "Descubriste un nuevo lugar?"}
        </h1>
      </div>

      {!isAdmin && !id && (
        <div className="mb-4 p-3 bg-orange-50 text-orange-700 rounded-xl text-sm">
          Tu sugerencia será revisada por un administrador antes de ser publicada.
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 space-y-5">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del lugar *</label>
          <input
            type="text"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            placeholder="Ej: Machu Picchu"
            required
            disabled={!isAdmin && !!id}
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <textarea
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            rows={3}
            placeholder="Describe el lugar..."
            disabled={!isAdmin && !!id}
          />
        </div>

        {/* Ubicación */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Ubicación</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={form.departamento_id}
              onChange={(e) => setForm({ ...form, departamento_id: e.target.value })}
              className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
              disabled={!isAdmin && !!id}
            >
              <option value="">Departamento</option>
              {departamentos.map((d) => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
            <select
              value={form.provincia_id}
              onChange={(e) => setForm({ ...form, provincia_id: e.target.value })}
              disabled={!form.departamento_id || (!isAdmin && !!id)}
              className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
            >
              <option value="">Provincia</option>
              {provincias.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
            <select
              value={form.distrito_id}
              onChange={(e) => setForm({ ...form, distrito_id: e.target.value })}
              disabled={!form.provincia_id || (!isAdmin && !!id)}
              className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
            >
              <option value="">Distrito</option>
              {distritos.map((d) => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Dirección */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
          <input
            type="text"
            value={form.direccion}
            onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            placeholder="Ej: Aguas Calientes, Cusco"
            disabled={!isAdmin && !!id}
          />
        </div>

        {/* Coordenadas */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Latitud</label>
            <input
              type="number"
              step="any"
              value={form.latitud}
              onChange={(e) => setForm({ ...form, latitud: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="-13.1631"
              disabled={!isAdmin && !!id}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Longitud</label>
            <input
              type="number"
              step="any"
              value={form.longitud}
              onChange={(e) => setForm({ ...form, longitud: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="-72.5450"
              disabled={!isAdmin && !!id}
            />
          </div>
        </div>

        {/* Categoría para usuarios */}
        {!isAdmin && !id && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
            <select
              value={form.categoria_id}
              onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              required
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.nombre}</option>
              ))}
            </select>
          </div>
        )}

        {/* Información adicional */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Horario de atención</label>
            <input
              type="text"
              value={form.horario}
              onChange={(e) => setForm({ ...form, horario: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="Ej: Lun-Dom 9:00-18:00"
              disabled={!isAdmin && !!id}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input
              type="text"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="Ej: +51 84 123456"
              disabled={!isAdmin && !!id}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sitio Web</label>
            <input
              type="url"
              value={form.sitio_web}
              onChange={(e) => setForm({ ...form, sitio_web: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="https://..."
              disabled={!isAdmin && !!id}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio Aproximado</label>
            <input
              type="text"
              value={form.precio_aprox}
              onChange={(e) => setForm({ ...form, precio_aprox: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="Ej: S/ 10 - S/ 50"
              disabled={!isAdmin && !!id}
            />
          </div>
        </div>

        {/* Imágenes */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Imágenes del Lugar</h3>
          
          {/* Para usuarios: mostrar/permitir subir 3 imágenes */}
          {!isAdmin && !id && (
            <div className="grid grid-cols-3 gap-4">
              {/* Imagen 1 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imagen 1 {isAdmin ? "(Portada)" : ""}
                </label>
                {form.imagen_1 ? (
                  <div className="mb-2 relative">
                    <img src={getImageUrl(form.imagen_1)} alt="Imagen 1" className="h-32 w-full object-cover rounded-xl" />
                    <button type="button" onClick={() => setForm({ ...form, imagen_1: "" })} className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full hover:bg-orange-600">×</button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={img1Ref} onChange={(e) => handleImageUpload(e, "imagen_1")} accept="image/*" className="hidden" />
                    <button type="button" onClick={() => img1Ref.current?.click()} disabled={uploading} className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-orange-400 hover:text-orange-500">
                      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      <span className="text-xs">Subir</span>
                    </button>
                  </>
                )}
              </div>
              {/* Imagen 2 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Imagen 2</label>
                {form.imagen_2 ? (
                  <div className="mb-2 relative">
                    <img src={getImageUrl(form.imagen_2)} alt="Imagen 2" className="h-32 w-full object-cover rounded-xl" />
                    <button type="button" onClick={() => setForm({ ...form, imagen_2: "" })} className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full hover:bg-orange-600">×</button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={img2Ref} onChange={(e) => handleImageUpload(e, "imagen_2")} accept="image/*" className="hidden" />
                    <button type="button" onClick={() => img2Ref.current?.click()} disabled={uploading} className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-orange-400 hover:text-orange-500">
                      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      <span className="text-xs">Subir</span>
                    </button>
                  </>
                )}
              </div>
              {/* Imagen 3 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Imagen 3</label>
                {form.imagen_3 ? (
                  <div className="mb-2 relative">
                    <img src={getImageUrl(form.imagen_3)} alt="Imagen 3" className="h-32 w-full object-cover rounded-xl" />
                    <button type="button" onClick={() => setForm({ ...form, imagen_3: "" })} className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full hover:bg-orange-600">×</button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={img3Ref} onChange={(e) => handleImageUpload(e, "imagen_3")} accept="image/*" className="hidden" />
                    <button type="button" onClick={() => img3Ref.current?.click()} disabled={uploading} className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-orange-400 hover:text-orange-500">
                      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      <span className="text-xs">Subir</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Para admin: mostrar imágenes existentes */}
          {isAdmin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imagen Principal (Portada)
                </label>
                {form.imagen_portada && (
                  <div className="mb-2 relative">
                    <img src={getImageUrl(form.imagen_portada)} alt="Portada" className="h-48 w-full object-cover rounded-xl" />
                    <button type="button" onClick={() => setForm({ ...form, imagen_portada: "" })} className="absolute top-2 right-2 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
                <input type="file" ref={portadaRef} onChange={(e) => handleImageUpload(e, "imagen_portada")} accept="image/*" className="hidden" />
                <button type="button" onClick={() => portadaRef.current?.click()} disabled={uploading} className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 disabled:opacity-50 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {uploading ? "Subiendo..." : (form.imagen_portada ? "Cambiar imagen" : "Seleccionar imagen")}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Imagen Adicional 1</label>
                  {form.imagen_adicional_1 && (
                    <div className="mb-2 relative">
                      <img src={getImageUrl(form.imagen_adicional_1)} alt="Imagen 1" className="h-32 w-full object-cover rounded-xl" />
                      <button type="button" onClick={() => setForm({ ...form, imagen_adicional_1: "" })} className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600 text-xs">×</button>
                    </div>
                  )}
                  <input type="file" ref={img1Ref} onChange={(e) => handleImageUpload(e, "imagen_adicional_1")} accept="image/*" className="hidden" />
                  <button type="button" onClick={() => img1Ref.current?.click()} disabled={uploading} className="w-full px-3 py-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 disabled:opacity-50 text-sm">
                    {uploading ? "..." : (form.imagen_adicional_1 ? "Cambiar" : "+ Agregar")}
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Imagen Adicional 2</label>
                  {form.imagen_adicional_2 && (
                    <div className="mb-2 relative">
                      <img src={getImageUrl(form.imagen_adicional_2)} alt="Imagen 2" className="h-32 w-full object-cover rounded-xl" />
                      <button type="button" onClick={() => setForm({ ...form, imagen_adicional_2: "" })} className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600 text-xs">×</button>
                    </div>
                  )}
                  <input type="file" ref={img2Ref} onChange={(e) => handleImageUpload(e, "imagen_adicional_2")} accept="image/*" className="hidden" />
                  <button type="button" onClick={() => img2Ref.current?.click()} disabled={uploading} className="w-full px-3 py-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 disabled:opacity-50 text-sm">
                    {uploading ? "..." : (form.imagen_adicional_2 ? "Cambiar" : "+ Agregar")}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Categorías */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categorías <span className="text-gray-400 font-normal">(selecciona una o más)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {categorias.map((cat) => {
              const selected = catsSeleccionadas.includes(cat.id);
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => isAdmin && toggleCat(cat.id)}
                  disabled={!isAdmin}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    selected
                      ? "text-white shadow-md"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  } ${!isAdmin ? "cursor-not-allowed opacity-70" : ""}`}
                  style={selected ? { backgroundColor: cat.color || "#F97316" } : {}}
                >
                  <CategoryIcon nombre={cat.nombre} icono={cat.icono} size={18} />
                  {cat.nombre}
                  {selected && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        {isAdmin && id && (
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 disabled:opacity-50 transition"
          >
            {loading ? "Guardando..." : "Actualizar Lugar"}
          </button>
        )}
        
        {!id && (
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 disabled:opacity-50 transition"
          >
            {loading ? "Guardando..." : (isAdmin ? "Crear Lugar" : "Enviar Sugerencia")}
          </button>
        )}
      </form>
    </div>
  );
}
