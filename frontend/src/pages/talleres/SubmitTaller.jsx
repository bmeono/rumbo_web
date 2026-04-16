import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Sparkles, ImagePlus, CheckCircle, Clock, X, Search } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";
import { useAuth } from "../../context/AuthContext";
import { toast } from "sonner";

export default function SubmitTaller() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [catsSeleccionadas, setCatsSeleccionadas] = useState([]);
  const [tiposTaller, setTiposTaller] = useState([]);
  const locationRef = useRef(null);
  const imgRef = useRef(null);
  const img1Ref = useRef(null);
  const img2Ref = useRef(null);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    instructor: "",
    tipo_taller: "",
    lugar_nombre: "",
    direccion: "",
    precio: "",
    duracion_horas: "",
    horario: "",
    contacto: "",
    imagen_portada: "",
    imagen_adicional_1: "",
    imagen_adicional_2: "",
    latitud: "",
    longitud: "",
    departamento_id: "",
    provincia_id: "",
    distrito_id: "",
  });

  useEffect(() => {
    Promise.all([
      api.get("/categorias/"),
      api.get("/tipos-taller/"),
      api.get("/ubicaciones/departamentos"),
    ]).then(([catRes, tiposRes, depRes]) => {
      setCategorias(catRes.data.data || []);
      setTiposTaller(tiposRes.data.data || []);
      setDepartamentos(depRes.data.data || []);
    });
  }, []);

  useEffect(() => {
    if (id) {
      setLoading(true);
      api.get(`/talleres/${id}`)
        .then((res) => {
          const t = res.data.data;
          setForm({
            nombre: t.nombre || "",
            descripcion: t.descripcion || "",
            instructor: t.instructor || "",
            tipo_taller: t.tipo_taller || "",
            lugar_nombre: t.lugar_nombre || "",
            direccion: t.direccion || "",
            precio: t.precio?.toString() || "",
            duracion_horas: t.duracion_horas?.toString() || "",
            horario: t.horario || "",
            contacto: t.contacto || "",
            imagen_portada: t.imagen_portada || "",
            imagen_adicional_1: t.imagen_adicional_1 || "",
            imagen_adicional_2: t.imagen_adicional_2 || "",
            latitud: t.latitud?.toString() || "",
            longitud: t.longitud?.toString() || "",
            departamento_id: "",
            provincia_id: "",
            distrito_id: t.distrito_id?.toString() || "",
          });
          if (t.categorias) {
            setCatsSeleccionadas(t.categorias.map((c) => c.id));
          }
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  useEffect(() => {
    if (form.departamento_id) {
      api.get(`/ubicaciones/departamentos/${form.departamento_id}/provincias`)
        .then((res) => setProvincias(res.data.data || []));
    } else {
      setProvincias([]);
      setDistritos([]);
    }
  }, [form.departamento_id]);

  useEffect(() => {
    if (form.provincia_id) {
      api.get(`/ubicaciones/provincias/${form.provincia_id}/distritos`)
        .then((res) => setDistritos(res.data.data || []));
    } else {
      setDistritos([]);
    }
  }, [form.provincia_id]);

  const toggleCat = (catId) => {
    setCatsSeleccionadas((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  async function handleImageUpload(e, field = "imagen_portada") {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      const res = await api.post("/upload/talleres", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.ok) {
        setForm((prev) => ({ ...prev, [field]: res.data.data.url }));
        toast.success("Imagen cargada");
      } else {
        toast.error(res.data.mensaje || "Error al subir imagen");
      }
    } catch (err) {
      toast.error("Error al subir imagen");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nombre.trim()) {
      toast.error("El nombre es requerido");
      return;
    }
    if (!form.descripcion.trim()) {
      toast.error("La descripción es requerida");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        instructor: form.instructor,
        tipo_taller: form.tipo_taller,
        lugar_nombre: form.lugar_nombre,
        direccion: form.direccion,
        precio: form.precio ? parseFloat(form.precio) : null,
        duracion_horas: form.duracion_horas ? parseFloat(form.duracion_horas) : null,
        horario: form.horario,
        contacto: form.contacto,
        imagen_portada: form.imagen_portada,
        imagen_adicional_1: form.imagen_adicional_1,
        imagen_adicional_2: form.imagen_adicional_2,
        latitud: form.latitud ? parseFloat(form.latitud) : null,
        longitud: form.longitud ? parseFloat(form.longitud) : null,
        distrito_id: form.distrito_id ? parseInt(form.distrito_id) : null,
        categorias: catsSeleccionadas,
      };

      let res;
      if (id) {
        res = await api.put(`/talleres/${id}`, payload);
        toast.success("Taller actualizado");
        navigate("/admin/talleres");
      } else {
        res = await api.post("/talleres/", payload);
        if (res.data.ok) {
          setSubmitted(true);
          toast.success(res.data.mensaje || "Taller enviado");
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al enviar");
    } finally {
      setLoading(false);
    }
  }

  const resetForm = () => {
    setForm({
      nombre: "", descripcion: "", instructor: "", tipo_taller: "",
      lugar_nombre: "", direccion: "", precio: "", duracion_horas: "",
      horario: "", contacto: "", imagen_portada: "",
      imagen_adicional_1: "", imagen_adicional_2: "",
      latitud: "", longitud: "",
      departamento_id: "", provincia_id: "", distrito_id: "",
    });
    setCatsSeleccionadas([]);
    setProvincias([]);
    setDistritos([]);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Taller enviado!</h2>
        <p className="text-gray-600 mb-6">
          Tu taller está siendo revisado por el equipo administrador. Te notificaremos cuando sea aprobado.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 transition"
          >
            Ir al inicio
          </button>
          <button
            onClick={() => {
              setSubmitted(false);
              resetForm();
            }}
            className="px-6 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
          >
            Enviar otro
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-orange-500" />
          {id ? "Editar taller" : "Agregar un taller o experiencia"}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {id ? "Actualiza los datos del taller." : "Comparte una actividad única con la comunidad. Será revisada antes de publicarse."}
        </p>
      </div>

      <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-6 flex gap-3">
        <Clock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-orange-700">
          Los talleres enviados pasan por un proceso de verificación antes de aparecer en la plataforma.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del taller *
          </label>
          <input
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            placeholder="Ej: Taller de cerámica andina"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción *
          </label>
          <textarea
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            rows={4}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            placeholder="Describe el taller: qué se aprende, a quién va dirigido, qué incluye..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de taller</label>
            <select
              value={form.tipo_taller}
              onChange={(e) => setForm({ ...form, tipo_taller: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 bg-white"
            >
              <option value="">Seleccionar tipo...</option>
              {tiposTaller.map((tipo) => (
                <option key={tipo.id} value={tipo.nombre}>{tipo.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Instructor / Organiza</label>
            <input
              value={form.instructor}
              onChange={(e) => setForm({ ...form, instructor: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="Nombre del instructor"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={form.departamento_id}
              onChange={(e) => setForm({ ...form, departamento_id: e.target.value, provincia_id: "", distrito_id: "" })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 bg-white"
            >
              <option value="">Departamento</option>
              {departamentos.map((d) => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
            <select
              value={form.provincia_id}
              onChange={(e) => setForm({ ...form, provincia_id: e.target.value, distrito_id: "" })}
              disabled={!form.departamento_id}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100 bg-white"
            >
              <option value="">Provincia</option>
              {provincias.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
            <select
              value={form.distrito_id}
              onChange={(e) => setForm({ ...form, distrito_id: e.target.value })}
              disabled={!form.provincia_id}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100 bg-white"
            >
              <option value="">Distrito</option>
              {distritos.map((d) => (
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
              value={form.latitud}
              onChange={(e) => setForm({ ...form, latitud: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="-13.5319"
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
              placeholder="-71.9675"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección o referencia</label>
          <input
            value={form.direccion}
            onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
            placeholder="Dirección del lugar donde se realiza"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Costo (S/)</label>
            <input
              type="number"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="0 = gratuito"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duración (horas)</label>
            <input
              type="number"
              step="0.5"
              value={form.duracion_horas}
              onChange={(e) => setForm({ ...form, duracion_horas: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="Ej: 2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Horario</label>
            <input
              value={form.horario}
              onChange={(e) => setForm({ ...form, horario: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
              placeholder="Ej: Sáb 10am"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contacto</label>
          <input
            value={form.contacto}
            onChange={(e) => setForm({ ...form, contacto: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500"
            placeholder="Email, teléfono o web"
          />
        </div>

        {categorias.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categorías</label>
            <div className="flex flex-wrap gap-2">
              {categorias.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCat(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    catsSeleccionadas.includes(cat.id)
                      ? "bg-orange-500 text-white border-orange-500"
                      : "bg-white border-gray-300 text-gray-700 hover:border-orange-500"
                  }`}
                >
                  {cat.nombre}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Foto del taller</label>
          {form.imagen_portada && (
            <div className="mb-3 relative inline-block">
              <img
                src={getImageUrl(form.imagen_portada)}
                alt="Preview"
                className="h-40 w-full max-w-xs object-cover rounded-xl"
              />
              <button
                type="button"
                onClick={() => setForm({ ...form, imagen_portada: "" })}
                className="absolute top-2 right-2 w-7 h-7 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center">
            <ImagePlus className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p className="text-sm text-gray-500 mb-2">Sube una foto del taller o actividad</p>
            <input
              type="file"
              ref={imgRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => imgRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 disabled:opacity-50 transition"
            >
              {uploading ? "Subiendo..." : "Seleccionar foto"}
            </button>
          </div>
        </div>

        {/* Imágenes adicionales */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Fotos adicionales (opcional)</label>
          <div className="grid grid-cols-2 gap-4">
            {/* Imagen adicional 1 */}
            <div>
              <p className="text-xs text-gray-500 mb-1">Imagen 2</p>
              {form.imagen_adicional_1 ? (
                <div className="relative">
                  <img src={getImageUrl(form.imagen_adicional_1)} alt="" className="h-32 w-full object-cover rounded-xl" />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, imagen_adicional_1: "" })}
                    className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="border border-dashed border-gray-300 rounded-xl p-4 text-center">
                  <input type="file" ref={img1Ref} onChange={(e) => handleImageUpload(e, "imagen_adicional_1")} accept="image/*" className="hidden" />
                  <button type="button" onClick={() => img1Ref.current?.click()} disabled={uploading} className="text-sm text-gray-500 hover:text-orange-500">
                    + Agregar
                  </button>
                </div>
              )}
            </div>
            {/* Imagen adicional 2 */}
            <div>
              <p className="text-xs text-gray-500 mb-1">Imagen 3</p>
              {form.imagen_adicional_2 ? (
                <div className="relative">
                  <img src={getImageUrl(form.imagen_adicional_2)} alt="" className="h-32 w-full object-cover rounded-xl" />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, imagen_adicional_2: "" })}
                    className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="border border-dashed border-gray-300 rounded-xl p-4 text-center">
                  <input type="file" ref={img2Ref} onChange={(e) => handleImageUpload(e, "imagen_adicional_2")} accept="image/*" className="hidden" />
                  <button type="button" onClick={() => img2Ref.current?.click()} disabled={uploading} className="text-sm text-gray-500 hover:text-orange-500">
                    + Agregar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 disabled:opacity-50 transition"
        >
          {loading ? "Enviando..." : "Enviar para revisión"}
        </button>
      </form>
    </div>
  );
}
