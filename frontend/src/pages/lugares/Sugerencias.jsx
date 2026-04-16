import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getImageUrl } from "../../utils/imageUtils";

export default function Sugerencias() {
  const { usuario } = useAuth();
  const img1Ref = useRef(null);
  const img2Ref = useRef(null);
  const img3Ref = useRef(null);
  
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    direccion: "",
    latitud: "",
    longitud: "",
    departamento_id: "",
    provincia_id: "",
    distrito_id: "",
    imagen_1: "",
    imagen_2: "",
    imagen_3: "",
  });
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);
  const [misSugerencias, setMisSugerencias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDepartamentos();
    loadMisSugerencias();
  }, []);

  useEffect(() => {
    if (formData.departamento_id) {
      loadProvincias(formData.departamento_id);
    } else {
      setProvincias([]);
      setDistritos([]);
    }
  }, [formData.departamento_id]);

  useEffect(() => {
    if (formData.provincia_id) {
      loadDistritos(formData.provincia_id);
    } else {
      setDistritos([]);
    }
  }, [formData.provincia_id]);

  async function loadDepartamentos() {
    try {
      const res = await api.get("/ubicaciones/departamentos");
      setDepartamentos(res.data.data || []);
    } catch (err) {
      console.error("Error cargando departamentos:", err);
    }
  }

  async function loadProvincias(depId) {
    try {
      const res = await api.get(`/ubicaciones/departamentos/${depId}/provincias`);
      setProvincias(res.data.data || []);
    } catch (err) {
      console.error("Error cargando provincias:", err);
    }
  }

  async function loadDistritos(provId) {
    try {
      const res = await api.get(`/ubicaciones/provincias/${provId}/distritos`);
      setDistritos(res.data.data || []);
    } catch (err) {
      console.error("Error cargando distritos:", err);
    }
  }

  async function loadMisSugerencias() {
    try {
      const res = await api.get("/sugerencias/lugar");
      setMisSugerencias(res.data.data || []);
    } catch (err) {
      console.error("Error cargando sugerencias:", err);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      if (name === "departamento_id") {
        newData.provincia_id = "";
        newData.distrito_id = "";
      }
      if (name === "provincia_id") {
        newData.distrito_id = "";
      }
      return newData;
    });
  }

  async function handleImageUpload(e, field) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("archivo", file);
      const res = await api.post("/upload/lugares", formDataUpload);
      if (res.data.ok) {
        setFormData((prev) => ({ ...prev, [field]: res.data.data.url }));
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

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMensaje(null);

    try {
      const payload = {
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        direccion: formData.direccion,
        latitud: formData.latitud ? parseFloat(formData.latitud) : null,
        longitud: formData.longitud ? parseFloat(formData.longitud) : null,
        distrito: formData.distrito_id ? parseInt(formData.distrito_id) : null,
        imagen_1: formData.imagen_1,
        imagen_2: formData.imagen_2,
        imagen_3: formData.imagen_3,
      };

      await api.post("/sugerencias/lugar", payload);
      setMensaje("¡Sugerencia enviada! Un administrador la revisará pronto.");
      setFormData({
        nombre: "",
        descripcion: "",
        direccion: "",
        latitud: "",
        longitud: "",
        departamento_id: "",
        provincia_id: "",
        distrito_id: "",
        imagen_1: "",
        imagen_2: "",
        imagen_3: "",
      });
      loadMisSugerencias();
    } catch (err) {
      setError(err.response?.data?.message || "Error al enviar sugerencia");
    } finally {
      setLoading(false);
    }
  }

  const estadoColor = (estado) => {
    switch (estado) {
      case "pendiente":
        return "bg-yellow-100 text-yellow-800";
      case "aprobada":
        return "bg-green-100 text-green-800";
      case "rechazada":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const estadoLabel = (estado) => {
    switch (estado) {
      case "pendiente":
        return "Pendiente";
      case "aprobada":
        return "Aprobada";
      case "rechazada":
        return "Rechazada";
      default:
        return estado;
    }
  };

  if (!usuario) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Sugerencias de Lugares</h1>
        <p className="text-gray-600 mb-4">
          Debes iniciar sesión para sugerir lugares.
        </p>
        <Link
          to="/login"
          className="inline-block px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
        >
          Iniciar Sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        Sugerencias de Lugares
      </h1>

      {mensaje && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg text-orange-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          ¿Conoces un lugar increíble que no está en Rumbo?
        </h2>
        <p className="text-gray-600 mb-6">
          Compártelo con nosotros y lo revisaremos para añadirlo a la plataforma.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del lugar *
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Ej: Laguna de Llanganuco"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción *
            </label>
            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              required
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Describe el lugar, qué lo hace especial..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dirección / Ubicación
            </label>
            <input
              type="text"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Ej: Yungas, La Paz, Bolivia"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Departamento
              </label>
              <select
                name="departamento_id"
                value={formData.departamento_id}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                <option value="">Seleccionar...</option>
                {departamentos.map((dep) => (
                  <option key={dep.id} value={dep.id}>
                    {dep.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Provincia
              </label>
              <select
                name="provincia_id"
                value={formData.provincia_id}
                onChange={handleChange}
                disabled={!formData.departamento_id}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100"
              >
                <option value="">Seleccionar...</option>
                {provincias.map((prov) => (
                  <option key={prov.id} value={prov.id}>
                    {prov.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Distrito
              </label>
              <select
                name="distrito_id"
                value={formData.distrito_id}
                onChange={handleChange}
                disabled={!formData.provincia_id}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:bg-gray-100"
              >
                <option value="">Seleccionar...</option>
                {distritos.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Latitud
              </label>
              <input
                type="number"
                name="latitud"
                value={formData.latitud}
                onChange={handleChange}
                step="any"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                placeholder="Ej: -9.9285"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Longitud
              </label>
              <input
                type="number"
                name="longitud"
                value={formData.longitud}
                onChange={handleChange}
                step="any"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                placeholder="Ej: -76.5089"
              />
            </div>
          </div>

          {/* Imágenes */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Imágenes de referencia <span className="text-gray-400 font-normal">(opcional, max 3)</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {/* Imagen 1 */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-2 text-center">
                {formData.imagen_1 ? (
                  <div className="relative">
                    <img src={getImageUrl(formData.imagen_1)} alt="1" className="h-24 w-full object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, imagen_1: "" }))}
                      className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full text-xs hover:bg-orange-600"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={img1Ref} onChange={(e) => handleImageUpload(e, "imagen_1")} accept="image/*" className="hidden" />
                    <button
                      type="button"
                      onClick={() => img1Ref.current?.click()}
                      disabled={uploading}
                      className="w-full h-24 flex flex-col items-center justify-center text-gray-400 hover:text-orange-500"
                    >
                      <svg className="w-8 h-8 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="text-xs">Imagen 1</span>
                    </button>
                  </>
                )}
              </div>

              {/* Imagen 2 */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-2 text-center">
                {formData.imagen_2 ? (
                  <div className="relative">
                    <img src={getImageUrl(formData.imagen_2)} alt="2" className="h-24 w-full object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, imagen_2: "" }))}
                      className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full text-xs hover:bg-orange-600"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={img2Ref} onChange={(e) => handleImageUpload(e, "imagen_2")} accept="image/*" className="hidden" />
                    <button
                      type="button"
                      onClick={() => img2Ref.current?.click()}
                      disabled={uploading}
                      className="w-full h-24 flex flex-col items-center justify-center text-gray-400 hover:text-orange-500"
                    >
                      <svg className="w-8 h-8 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="text-xs">Imagen 2</span>
                    </button>
                  </>
                )}
              </div>

              {/* Imagen 3 */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-2 text-center">
                {formData.imagen_3 ? (
                  <div className="relative">
                    <img src={getImageUrl(formData.imagen_3)} alt="3" className="h-24 w-full object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, imagen_3: "" }))}
                      className="absolute top-1 right-1 w-6 h-6 bg-orange-500 text-white rounded-full text-xs hover:bg-orange-600"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="file" ref={img3Ref} onChange={(e) => handleImageUpload(e, "imagen_3")} accept="image/*" className="hidden" />
                    <button
                      type="button"
                      onClick={() => img3Ref.current?.click()}
                      disabled={uploading}
                      className="w-full h-24 flex flex-col items-center justify-center text-gray-400 hover:text-orange-500"
                    >
                      <svg className="w-8 h-8 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="text-xs">Imagen 3</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition disabled:opacity-50"
          >
            {loading ? "Enviando..." : "Enviar Sugerencia"}
          </button>
        </form>
      </div>

      {misSugerencias.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Mis Sugerencias
          </h2>
          <div className="space-y-3">
            {misSugerencias.map((sug) => (
              <div
                key={sug.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{sug.nombre}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {sug.descripcion}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(sug.creado_en).toLocaleDateString("es-PE")}
                    </p>
                  </div>
                  <span
                    className={`ml-4 px-2 py-1 rounded-full text-xs font-medium ${estadoColor(sug.estado)}`}
                  >
                    {estadoLabel(sug.estado)}
                  </span>
                </div>
                {/* Mostrar imágenes de la sugerencia */}
                {(sug.imagen_1 || sug.imagen_2 || sug.imagen_3) && (
                  <div className="flex gap-2 mt-3">
                    {sug.imagen_1 && (
                      <img src={getImageUrl(sug.imagen_1)} alt="1" className="h-16 w-16 object-cover rounded-lg" />
                    )}
                    {sug.imagen_2 && (
                      <img src={getImageUrl(sug.imagen_2)} alt="2" className="h-16 w-16 object-cover rounded-lg" />
                    )}
                    {sug.imagen_3 && (
                      <img src={getImageUrl(sug.imagen_3)} alt="3" className="h-16 w-16 object-cover rounded-lg" />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
