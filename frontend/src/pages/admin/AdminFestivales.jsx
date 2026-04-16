import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Edit, Trash2, Calendar, Search } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

const TIPOS = {
  cultural: { label: "Cultural", color: "bg-purple-100 text-purple-700" },
  religious: { label: "Religioso", color: "bg-blue-100 text-blue-700" },
  gastronomic: { label: "Gastronómico", color: "bg-orange-100 text-orange-700" },
  folkloric: { label: "Folklórico", color: "bg-green-100 text-green-700" },
};

export default function AdminFestivales() {
  const [festivales, setFestivales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    cargarFestivales();
  }, []);

  async function cargarFestivales() {
    setLoading(true);
    try {
      const res = await api.get("/festivales/?limite=100");
      setFestivales(res.data.data || []);
    } catch (err) {
      console.error("Error cargando festivales:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id, nombre) {
    if (!confirm(`¿Eliminar "${nombre}"?`)) return;
    
    setDeleting(id);
    try {
      await api.delete(`/festivales/${id}`);
      setFestivales(prev => prev.filter(f => f.id !== id));
    } catch (err) {
      alert("Error al eliminar: " + (err.response?.data?.message || err.message));
    } finally {
      setDeleting(null);
    }
  }

  const filtered = festivales.filter(f => 
    f.nombre?.toLowerCase().includes(search.toLowerCase()) ||
    f.tipo?.toLowerCase().includes(search.toLowerCase()) ||
    f.distrito?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Festivales</h1>
          <p className="text-gray-500 text-sm">Gestiona las festividades del Perú</p>
        </div>
        <Link
          to="/festivales/nuevo"
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
        >
          <Plus size={18} />
          Nuevo Festival
        </Link>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar festivales..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No se encontraron festivales</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Festival</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Tipo</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Ubicación</th>
                  <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((fest) => {
                  const tipo = TIPOS[fest.tipo] || { label: fest.tipo, color: "bg-gray-100 text-gray-700" };
                  const mes = MESES[fest.mes - 1] || fest.mes;
                  
                  return (
                    <tr key={fest.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            {fest.foto_principal ? (
                              <img 
                                src={getImageUrl(fest.foto_principal)} 
                                alt={fest.nombre}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl">🎭</div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{fest.nombre}</p>
                            <p className="text-sm text-gray-500 line-clamp-1">{fest.descripcion}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${tipo.color}`}>
                          {tipo.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="text-gray-900">{mes} {fest.anio}</p>
                          <p className="text-gray-500">{fest.duracion_dias} día{fest.duracion_dias !== 1 ? "s" : ""}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">{fest.distrito || "N/A"}</p>
                        <p className="text-sm text-gray-500">{fest.provincia}, {fest.departamento}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/festivales/editar/${fest.id}`}
                            className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Edit size={18} />
                          </Link>
                          <button
                            onClick={() => handleDelete(fest.id, fest.nombre)}
                            disabled={deleting === fest.id}
                            className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition disabled:opacity-50"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
