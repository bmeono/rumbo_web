import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { Camera, MapPin, Save } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const PAISES = [
  { codigo: "PE", nombre: "Perú" },
  { codigo: "AR", nombre: "Argentina" },
  { codigo: "BO", nombre: "Bolivia" },
  { codigo: "CL", nombre: "Chile" },
  { codigo: "CO", nombre: "Colombia" },
  { codigo: "EC", nombre: "Ecuador" },
  { codigo: "PY", nombre: "Paraguay" },
  { codigo: "UY", nombre: "Uruguay" },
  { codigo: "VE", nombre: "Venezuela" },
  { codigo: "MX", nombre: "México" },
  { codigo: "ES", nombre: "España" },
  { codigo: "US", nombre: "Estados Unidos" },
  { codigo: "OTHER", nombre: "Otro" },
];

export default function Perfil() {
  const { usuario, setUsuario } = useAuth();
  const [form, setForm] = useState({
    nombre: usuario?.nombre || "",
    bio: usuario?.bio || "",
    pais: usuario?.pais || "PE",
    foto_perfil: usuario?.foto_perfil || "",
    departamento_id: "",
    provincia_id: "",
    distrito_id: "",
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);
  const [loadingUbigeo, setLoadingUbigeo] = useState(false);

  const isPeru = form.pais === "PE";

  useEffect(() => {
    api.get("/ubicaciones/departamentos").then(res => {
      setDepartamentos(res.data.data || []);
    });
  }, []);

  useEffect(() => {
    if (isPeru && form.departamento_id) {
      setLoadingUbigeo(true);
      api.get(`/ubicaciones/departamentos/${form.departamento_id}/provincias`)
        .then(res => setProvincias(res.data.data || []))
        .finally(() => setLoadingUbigeo(false));
    } else {
      setProvincias([]);
      setDistritos([]);
    }
    setForm(prev => ({ ...prev, provincia_id: "", distrito_id: "" }));
  }, [form.departamento_id, isPeru]);

  useEffect(() => {
    if (isPeru && form.provincia_id) {
      setLoadingUbigeo(true);
      api.get(`/ubicaciones/provincias/${form.provincia_id}/distritos`)
        .then(res => setDistritos(res.data.data || []))
        .finally(() => setLoadingUbigeo(false));
    } else {
      setDistritos([]);
    }
    setForm(prev => ({ ...prev, distrito_id: "" }));
  }, [form.provincia_id, isPeru]);

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);

      const res = await api.post("/upload/perfiles", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const imagenPath = res.data.data?.url || res.data.data?.path || res.data.data;
      setForm(prev => ({ ...prev, foto_perfil: imagenPath }));
      setMsg("Imagen cargada");
    } catch (err) {
      console.error(err);
      setMsg("Error al cargar imagen");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        nombre: form.nombre,
        bio: form.bios,
        pais: form.pais,
        foto_perfil: form.foto_perfil,
      };

      if (isPeru) {
        payload.departamento_id = form.departamento_id ? parseInt(form.departamento_id) : null;
        payload.provincia_id = form.provincia_id ? parseInt(form.provincia_id) : null;
        payload.distrito_id = form.distrito_id ? parseInt(form.distrito_id) : null;
      }

      await api.put("/usuarios/perfil", payload);
      
      const updatedUser = { ...usuario, ...payload };
      localStorage.setItem("usuario", JSON.stringify(updatedUser));
      setUsuario(updatedUser);
      
      setMsg("Perfil actualizado");
    } catch (err) {
      setMsg("Error al actualizar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mi Perfil</h1>

      {msg && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">{msg}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm space-y-6">
        {/* Avatar Section */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 border-4 border-gray-200">
              {form.foto_perfil ? (
                <img 
                  src={getImageUrl(form.foto_perfil)} 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-orange-500 text-4xl font-bold bg-gradient-to-br from-orange-100 to-orange-200">
                  {usuario?.nombre?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 w-10 h-10 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600 transition shadow-lg"
            >
              {uploading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera size={20} />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">Foto de perfil</p>
        </div>

        {/* User Info */}
        <div className="text-center pb-4 border-b">
          <p className="font-semibold text-gray-800">{usuario?.email}</p>
          <p className="text-sm text-gray-500 capitalize">Rol: {usuario?.rol}</p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input
              value={form.nombre}
              onChange={e => setForm({...form, nombre: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Tu nombre"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Biografía</label>
            <textarea
              value={form.bio}
              onChange={e => setForm({...form, bio: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              rows={3}
              placeholder="Cuéntanos sobre ti..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">País</label>
            <select
              value={form.pais}
              onChange={e => setForm({...form, pais: e.target.value})}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="">Seleccionar país</option>
              {PAISES.map(p => (
                <option key={p.codigo} value={p.codigo}>{p.nombre}</option>
              ))}
            </select>
          </div>

          {/* Peru only: Ubigeo */}
          {isPeru && (
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <MapPin size={18} />
                <span>Ubicación en Perú</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Departamento</label>
                  <select
                    value={form.departamento_id}
                    onChange={e => setForm({...form, departamento_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                    disabled={loadingUbigeo}
                  >
                    <option value="">Seleccionar</option>
                    {departamentos.map(d => (
                      <option key={d.id} value={d.id}>{d.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">Provincia</label>
                  <select
                    value={form.provincia_id}
                    onChange={e => setForm({...form, provincia_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                    disabled={loadingUbigeo || !form.departamento_id}
                  >
                    <option value="">Seleccionar</option>
                    {provincias.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">Distrito</label>
                  <select
                    value={form.distrito_id}
                    onChange={e => setForm({...form, distrito_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm"
                    disabled={loadingUbigeo || !form.provincia_id}
                  >
                    <option value="">Seleccionar</option>
                    {distritos.map(d => (
                      <option key={d.id} value={d.id}>{d.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 transition disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Save size={20} />
              Guardar Cambios
            </>
          )}
        </button>
      </form>
    </div>
  );
}