import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, ChevronRight, MapPin, Building2, Map } from "lucide-react";
import api from "../../services/api";
import { toast } from "sonner";

export default function AdminUbigeos() {
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);
  const [selectedDep, setSelectedDep] = useState(null);
  const [selectedProv, setSelectedProv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingProv, setLoadingProv] = useState(false);
  const [loadingDist, setLoadingDist] = useState(false);
  const [searchDep, setSearchDep] = useState("");
  const [searchProv, setSearchProv] = useState("");
  const [searchDist, setSearchDist] = useState("");

  const [editModal, setEditModal] = useState({ open: false, type: "", data: null });
  const [editName, setEditName] = useState("");

  useEffect(() => {
    loadDepartamentos();
  }, []);

  async function loadDepartamentos() {
    try {
      const res = await api.get("/ubicaciones/departamentos");
      setDepartamentos(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function loadProvincias(depId) {
    setLoadingProv(true);
    try {
      const res = await api.get(`/ubicaciones/departamentos/${depId}/provincias`);
      setProvincias(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoadingProv(false);
    }
  }

  async function loadDistritos(provId) {
    setLoadingDist(true);
    try {
      const res = await api.get(`/ubicaciones/provincias/${provId}/distritos`);
      setDistritos(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoadingDist(false);
    }
  }

  function selectDepartamento(dep) {
    setSelectedDep(dep);
    setSelectedProv(null);
    setProvincias([]);
    setDistritos([]);
    setSearchProv("");
    setSearchDist("");
    loadProvincias(dep.id);
  }

  function selectProvincia(prov) {
    setSelectedProv(prov);
    setSearchDist("");
    loadDistritos(prov.id);
  }

  function openEditModal(type, data) {
    setEditModal({ open: true, type, data });
    setEditName(data.nombre);
  }

  function openAddModal(type) {
    setEditModal({ open: true, type, data: null });
    setEditName("");
  }

  async function handleSave() {
    const { type, data } = editModal;
    try {
      if (type === "departamento") {
        if (data) {
          await api.put(`/ubicaciones/departamentos/${data.id}`, { nombre: editName });
          toast.success("Departamento actualizado");
        } else {
          await api.post("/ubicaciones/departamentos/", { nombre: editName, codigo: "XX" });
          toast.success("Departamento creado");
        }
      } else if (type === "provincia") {
        if (data) {
          await api.put(`/ubicaciones/provincias/${data.id}`, { nombre: editName });
          toast.success("Provincia actualizada");
        } else {
          await api.post("/ubicaciones/provincias/", { nombre: editName, departamento_id: selectedDep.id });
          toast.success("Provincia creada");
        }
      } else if (type === "distrito") {
        if (data) {
          await api.put(`/ubicaciones/distritos/${data.id}`, { nombre: editName });
          toast.success("Distrito actualizado");
        } else {
          await api.post("/ubicaciones/distritos/", { nombre: editName, provincia_id: selectedProv.id });
          toast.success("Distrito creado");
        }
      }
      setEditModal({ open: false, type: "", data: null });
      if (type === "departamento") loadDepartamentos();
      else if (type === "provincia") loadProvincias(selectedDep.id);
      else if (type === "distrito") loadDistritos(selectedProv.id);
    } catch (err) {
      toast.error("Error al guardar");
    }
  }

  async function handleDelete(type, id, nombre) {
    if (!confirm(`¿Eliminar ${nombre}? Esto eliminará todos los hijos.`)) return;
    try {
      if (type === "departamento") {
        await api.delete(`/ubicaciones/departamentos/${id}`);
        loadDepartamentos();
        setSelectedDep(null);
        setProvincias([]);
        setDistritos([]);
      } else if (type === "provincia") {
        await api.delete(`/ubicaciones/provincias/${id}`);
        loadProvincias(selectedDep.id);
        setSelectedProv(null);
        setDistritos([]);
      } else if (type === "distrito") {
        await api.delete(`/ubicaciones/distritos/${id}`);
        loadDistritos(selectedProv.id);
      }
      toast.success("Eliminado");
    } catch (err) {
      toast.error("Error al eliminar");
    }
  }

  const totalDepartamentos = departamentos.length;
  const totalProvincias = departamentos.reduce((acc, d) => acc + (d.cantidad_provincias || 0), 0);
  const totalDistritos = departamentos.reduce((acc, d) => acc + (d.cantidad_distritos || 0), 0);

  const filteredDepartamentos = departamentos.filter((d) =>
    d.nombre.toLowerCase().includes(searchDep.toLowerCase())
  );
  const filteredProvincias = provincias.filter((p) =>
    p.nombre.toLowerCase().includes(searchProv.toLowerCase())
  );
  const filteredDistritos = distritos.filter((d) =>
    d.nombre.toLowerCase().includes(searchDist.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <Link to="/admin">
          <button className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Ubicaciones</h1>
          <p className="text-sm text-gray-500">{totalDepartamentos} departamentos · {totalProvincias} provincias · {totalDistritos} distritos</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:border-orange-300 transition cursor-pointer" onClick={() => {
          setSelectedDep(null);
          setSelectedProv(null);
          setProvincias([]);
          setDistritos([]);
          setSearchProv("");
          setSearchDist("");
        }}>
          <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
            <MapPin className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalDepartamentos}</p>
            <p className="text-sm text-gray-500">Departamentos</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:border-orange-300 transition cursor-pointer" onClick={() => {
          if (selectedDep) {
            setSelectedProv(null);
            setDistritos([]);
            setSearchDist("");
          }
        }}>
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalProvincias}</p>
            <p className="text-sm text-gray-500">Provincias</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:border-orange-300 transition cursor-pointer">
          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
            <Map className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{totalDistritos}</p>
            <p className="text-sm text-gray-500">Distritos</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Departamentos */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <MapPin size={18} className="text-orange-600" />
              Departamentos
            </h2>
            <button
              onClick={() => openAddModal("departamento")}
              className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition"
            >
              <Plus size={16} />
            </button>
          </div>
          <input
            type="text"
            placeholder="Buscar..."
            value={searchDep}
            onChange={(e) => setSearchDep(e.target.value)}
            className="mx-4 mt-3 w-auto px-3 py-2 border border-gray-300 rounded-xl text-sm"
          />
          <div className="max-h-96 overflow-y-auto mt-2">
            {loading ? (
              <p className="p-4 text-center text-gray-500">Cargando...</p>
            ) : filteredDepartamentos.length === 0 ? (
              <p className="p-4 text-center text-gray-400">Sin resultados</p>
            ) : (
              filteredDepartamentos.map((dep) => (
                <div
                  key={dep.id}
                  onClick={() => selectDepartamento(dep)}
                  className={`group flex items-center justify-between px-4 py-3 hover:bg-gray-50 border-b cursor-pointer transition ${
                    selectedDep?.id === dep.id ? "bg-orange-50 border-l-4 border-l-orange-500" : ""
                  }`}
                >
                  <div>
                    <p className="font-medium text-gray-900">{dep.nombre}</p>
                    <p className="text-xs text-gray-500">
                      {dep.cantidad_provincias} provincias · {dep.cantidad_distritos} distritos
                    </p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => openEditModal("departamento", dep)} className="p-1.5 hover:bg-gray-200 rounded-lg">
                      <Pencil size={14} className="text-gray-500" />
                    </button>
                    <button onClick={() => handleDelete("departamento", dep.id, dep.nombre)} className="p-1.5 hover:bg-orange-100 rounded-lg">
                      <Trash2 size={14} className="text-orange-500" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Provincias */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Building2 size={18} className="text-purple-600" />
              Provincias
            </h2>
            {selectedDep && (
              <button
                onClick={() => openAddModal("provincia")}
                className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition"
              >
                <Plus size={16} />
              </button>
            )}
          </div>
          {selectedDep && (
            <div className="mx-4 mt-3">
              <p className="text-xs text-gray-500 mb-1">De: {selectedDep.nombre}</p>
              <input
                type="text"
                placeholder="Buscar..."
                value={searchProv}
                onChange={(e) => setSearchProv(e.target.value)}
                className="w-auto px-3 py-2 border border-gray-300 rounded-xl text-sm"
              />
            </div>
          )}
          <div className="max-h-96 overflow-y-auto mt-2">
            {!selectedDep ? (
              <div className="p-8 text-center">
                <Building2 size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-gray-400 text-sm">Selecciona un departamento para ver sus provincias</p>
              </div>
            ) : loadingProv ? (
              <p className="p-4 text-center text-gray-500">Cargando...</p>
            ) : filteredProvincias.length === 0 ? (
              <div className="p-8 text-center">
                <Building2 size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-gray-400 text-sm">Sin provincias</p>
              </div>
            ) : (
              filteredProvincias.map((prov) => (
                <div
                  key={prov.id}
                  onClick={() => selectProvincia(prov)}
                  className={`group flex items-center justify-between px-4 py-3 hover:bg-gray-50 border-b cursor-pointer transition ${
                    selectedProv?.id === prov.id ? "bg-purple-50 border-l-4 border-l-purple-500" : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ChevronRight size={16} className="text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">{prov.nombre}</p>
                      <p className="text-xs text-gray-500">
                        {prov.cantidad_distritos} distritos
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => openEditModal("provincia", prov)} className="p-1.5 hover:bg-gray-200 rounded-lg">
                      <Pencil size={14} className="text-gray-500" />
                    </button>
                    <button onClick={() => handleDelete("provincia", prov.id, prov.nombre)} className="p-1.5 hover:bg-orange-100 rounded-lg">
                      <Trash2 size={14} className="text-orange-500" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Distritos */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Map size={18} className="text-blue-600" />
              Distritos
            </h2>
            {selectedProv && (
              <button
                onClick={() => openAddModal("distrito")}
                className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition"
              >
                <Plus size={16} />
              </button>
            )}
          </div>
          {selectedProv && (
            <div className="mx-4 mt-3">
              <p className="text-xs text-gray-500 mb-1">De: {selectedProv.nombre}</p>
              <input
                type="text"
                placeholder="Buscar..."
                value={searchDist}
                onChange={(e) => setSearchDist(e.target.value)}
                className="w-auto px-3 py-2 border border-gray-300 rounded-xl text-sm"
              />
            </div>
          )}
          <div className="max-h-96 overflow-y-auto mt-2">
            {!selectedProv ? (
              <div className="p-8 text-center">
                <Map size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-gray-400 text-sm">Selecciona una provincia para ver sus distritos</p>
              </div>
            ) : loadingDist ? (
              <p className="p-4 text-center text-gray-500">Cargando...</p>
            ) : filteredDistritos.length === 0 ? (
              <div className="p-8 text-center">
                <Map size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-gray-400 text-sm">Sin distritos</p>
              </div>
            ) : (
              filteredDistritos.map((dist) => (
                <div
                  key={dist.id}
                  className="group flex items-center justify-between px-4 py-3 hover:bg-gray-50 border-b transition"
                >
                  <div className="flex items-center gap-2">
                    <ChevronRight size={16} className="text-gray-400" />
                    <p className="font-medium text-gray-900">{dist.nombre}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button onClick={() => openEditModal("distrito", dist)} className="p-1.5 hover:bg-gray-200 rounded-lg">
                      <Pencil size={14} className="text-gray-500" />
                    </button>
                    <button onClick={() => handleDelete("distrito", dist.id, dist.nombre)} className="p-1.5 hover:bg-orange-100 rounded-lg">
                      <Trash2 size={14} className="text-orange-500" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {editModal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setEditModal({ open: false, type: "", data: null })}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editModal.data ? "Editar" : "Nuevo"} {editModal.type === "departamento" ? "Departamento" : editModal.type === "provincia" ? "Provincia" : "Distrito"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  autoFocus
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModal({ open: false, type: "", data: null })}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
                >
                  {editModal.data ? "Actualizar" : "Crear"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
