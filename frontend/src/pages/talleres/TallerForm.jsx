import { useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

export default function TallerForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ nombre: "", descripcion: "", ubicacion: "", fecha: "", precio: "", imagen: "" });
  const [loading, setLoading] = useState(false);

  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      const res = await api.post("/upload/talleres", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (res.data.success) {
        setForm(prev => ({ ...prev, imagen: res.data.data.url }));
      }
    } catch (err) {
      alert("Error al subir imagen");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) await api.put(`/talleres/${id}`, form);
      else await api.post("/talleres/", form);
      navigate("/");
    } catch { alert("Error al guardar"); }
    finally { setLoading(false); }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{id ? "Editar Taller" : "Agregar Taller"}</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
          <input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <textarea value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg" rows={3} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
            <input value={form.ubicacion} onChange={e => setForm({...form, ubicacion: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
            <input type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Precio (S/)</label>
          <input type="number" value={form.precio} onChange={e => setForm({...form, precio: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Imagen</label>
          {form.imagen && (
            <div className="mb-2">
              <img src={form.imagen} alt="Preview" className="h-32 object-cover rounded-lg" />
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden" 
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50">
              {uploading ? "Subiendo..." : "Seleccionar imagen"}
            </button>
            {form.imagen && (
              <button type="button" onClick={() => setForm({...form, imagen: ""})}
                className="px-4 py-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200">
                Eliminar
              </button>
            )}
          </div>
        </div>
        <button type="submit" disabled={loading}
          className="w-full bg-orange-500 text-white py-2 rounded-lg font-medium hover:bg-orange-600">
          {loading ? "Guardando..." : "Guardar"}
        </button>
      </form>
    </div>
  );
}
