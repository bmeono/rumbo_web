import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { toast } from "sonner";

const roleColors = {
  admin: "bg-orange-100 text-orange-700",
  agencia: "bg-green-100 text-green-700",
  usuario: "bg-blue-100 text-blue-700",
  user: "bg-gray-100 text-gray-700",
};

const roleLabels = {
  admin: "Admin",
  agencia: "Agencia",
  usuario: "Usuario",
  user: "Usuario",
};

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [uRes, rRes] = await Promise.all([
        api.get("/usuarios/"),
        api.get("/roles/").catch(() => ({ data: { data: [] } })),
      ]);
      setUsuarios(uRes.data.data || []);
      setRoles(rRes.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function updateRole(usuarioId, nuevoRolId) {
    try {
      await api.put(`/usuarios/${usuarioId}`, { rol_id: parseInt(nuevoRolId) });
      toast.success("Rol actualizado");
      loadData();
    } catch (err) {
      toast.error("Error al actualizar rol");
    }
  }

  const filteredUsuarios = usuarios.filter(
    (u) =>
      (u.nombre || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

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
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
          <p className="text-sm text-gray-500">{usuarios.length} usuarios registrados</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
        </div>
      ) : filteredUsuarios.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <p>No hay usuarios</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUsuarios.map((user) => (
            <div
              key={user.id}
              className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-200"
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                {user.foto_perfil ? (
                  <img src={user.foto_perfil} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-orange-500 font-bold">{user.nombre?.charAt(0)?.toUpperCase() || "?"}</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{user.nombre || "Sin nombre"}</h3>
                <p className="text-sm text-gray-500 truncate">{user.email}</p>
              </div>

              {/* Role Badge */}
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleColors[user.rol] || roleColors.user}`}>
                {roleLabels[user.rol] || user.rol || "Usuario"}
              </span>

              {/* Role Selector */}
              <select
                value={user.rol_id || ""}
                onChange={(e) => updateRole(user.id, e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Seleccionar rol</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
