import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Search, X, MapPin, Star, Plus, Trash2, Calendar, ChevronLeft } from "lucide-react";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUtils";
import { CategoryBadge } from "../../components/ui/CategoryIcon";

function calculateDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function getSuggestionsForItem(item, allLugares, allTalleres, existingParadas) {
  const sameType = item.tipo === "lugar" ? allLugares : allTalleres;
  const otherType = item.tipo === "lugar" ? allTalleres : allLugares;
  
  const suggestions = [];
  
  const alreadyAddedIds = existingParadas.map(p => p.lugar_id || p.taller_id);
  
  // ================================================================
  // BÚSQUEDA EN EL MISMO TIPO (lugar→lugares, taller→talleres)
  // ================================================================
  sameType.forEach(candidate => {
    if (candidate.id === item.id || alreadyAddedIds.includes(candidate.id)) return;
    
    let score = 0;
    
    // Mismas categorías (+15 puntos)
    const sameCategories = item.categorias?.some(cat => 
      candidate.categorias?.some(cc => cc.id === cat.id)
    );
    if (sameCategories) score += 15;
    
    // Mismo departamento/provincia (+8 puntos)
    if (item.departamento && candidate.departamento && item.departamento === candidate.departamento) {
      score += 8;
    }
    if (item.provincia && candidate.provincia && item.provincia === candidate.provincia) {
      score += 5;
    }
    
    // Calificación alta (+10 puntos)
    const rating = candidate.calificacion || candidate.valoracion || 0;
    if (rating > 3) score += 10;
    else if (rating > 0) score += rating * 2;
    
    // Ubicación cercana dentro de 100km (+20 puntos max)
    let dist = null;
    if (item.latitud && item.longitud && candidate.latitud && candidate.longitud) {
      dist = calculateDistance(item.latitud, item.longitud, candidate.latitud, candidate.longitud);
      if (dist !== null) {
        if (dist < 10) score += 20;        // Muy cerca (<10km)
        else if (dist < 30) score += 12;  // Cerca (10-30km)
        else if (dist < 50) score += 8;    // Medio (30-50km)
        else if (dist < 100) score += 4;   // Lejos pero acceptable (50-100km)
      }
    }
    
    // Si tiene imagen, prioritized (+3 puntos)
    if (candidate.imagen_portada) score += 3;
    
    // Agregar si tiene algún score
    if (score > 0) {
      suggestions.push({ ...candidate, tipo: item.tipo, score, distancia: dist });
    }
  });
  
  // ================================================================
  // BÚSQUEDA EN EL OTRO TIPO (lugar→talleres, taller→lugares)
  // ================================================================
  otherType.forEach(candidate => {
    if (alreadyAddedIds.includes(candidate.id)) return;
    
    let score = 0;
    
    // Mismas categorías (+8 puntos - menos weight para tipo diferente)
    const sameCategories = item.categorias?.some(cat => 
      candidate.categorias?.some(cc => cc.id === cat.id)
    );
    if (sameCategories) score += 8;
    
    // Mismo departamento/provincia (+5 puntos)
    if (item.departamento && candidate.departamento && item.departamento === candidate.departamento) {
      score += 5;
    }
    if (item.provincia && candidate.provincia && item.provincia === candidate.provincia) {
      score += 3;
    }
    
    // Calificación (+5 puntos)
    const rating = candidate.calificacion || candidate.valoracion || 0;
    if (rating > 3) score += 5;
    else if (rating > 0) score += rating;
    
    // Ubicación cercana (+10 puntos max)
    let dist = null;
    if (item.latitud && item.longitud && candidate.latitud && candidate.longitud) {
      dist = calculateDistance(item.latitud, item.longitud, candidate.latitud, candidate.longitud);
      if (dist !== null) {
        if (dist < 10) score += 10;
        else if (dist < 30) score += 6;
        else if (dist < 50) score += 3;
      }
    }
    
    if (candidate.imagen_portada) score += 2;
    
    if (score > 0) {
      suggestions.push({ ...candidate, tipo: item.tipo === "lugar" ? "taller" : "lugar", score, distancia: dist });
    }
  });
  
  // Ordenar por score y retornar los mejores 5
  return suggestions.sort((a, b) => b.score - a.score).slice(0, 5);
}

function SugerenciasSection({ item, suggestions, onAdd, onClose }) {
  if (suggestions.length === 0) return null;
  
  return (
    <div className="mt-3 ml-24 p-4 bg-orange-50 rounded-xl border border-orange-100 animate-fadeIn">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-orange-700">También te podría interesar</h4>
        <button onClick={onClose} className="text-orange-400 hover:text-orange-600">
          <X size={16} />
        </button>
      </div>
      <div className="space-y-2">
        {suggestions.map(sug => {
          const distance = item.latitud && item.longitud && sug.latitud && sug.longitud
            ? calculateDistance(item.latitud, item.longitud, sug.latitud, sug.longitud)
            : null;
          
          return (
            <div key={`${sug.tipo}-${sug.id}`} className="flex items-center gap-3 p-2 bg-white rounded-lg">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {sug.imagen_portada ? (
                  <img src={getImageUrl(sug.imagen_portada)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    {sug.tipo === "lugar" ? <MapPin size={16} className="text-gray-400" /> : <Star size={16} className="text-gray-400" />}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{sug.nombre}</p>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  {distance && <span>~{distance.toFixed(1)} km</span>}
                  {(sug.calificacion || sug.valoracion) && (
                    <span className="flex items-center gap-0.5 text-yellow-500">
                      ★ {(sug.calificacion || sug.valoracion || 0).toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => onAdd(sug, sug.tipo)}
                className="px-3 py-1.5 bg-orange-500 text-white text-xs font-medium rounded-lg hover:bg-orange-600 transition"
              >
                + Agregar
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AutocompleteSelect({ value, onChange, options, placeholder, searchPlaceholder, renderOption, icon: Icon }) {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selectedOption = options.find(o => o.id === parseInt(value));

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = search
    ? options.filter(o => o.nombre?.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => { setIsOpen(true); setSearch(""); inputRef.current?.focus(); }}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-left flex items-center gap-3 hover:border-orange-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
      >
        {Icon && <Icon className="w-5 h-5 text-gray-400" />}
        {selectedOption ? (
          <span className="font-medium text-gray-900 truncate">{renderOption(selectedOption)}</span>
        ) : (
          <span className="text-gray-400 truncate">{placeholder}</span>
        )}
      </button>
      
      {value && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onChange(""); setSearch(""); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>
      )}

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl max-h-72 overflow-hidden">
          <div className="p-3 border-b bg-gray-50 flex items-center gap-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="flex-1 text-sm outline-none bg-transparent"
              autoFocus
            />
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-gray-500 text-sm">No encontrado</div>
            ) : (
              filtered.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => { onChange(opt.id.toString()); setIsOpen(false); setSearch(""); }}
                  className={`w-full px-4 py-3 text-left hover:bg-orange-50 flex items-center gap-3 ${
                    opt.id === parseInt(value) ? "bg-orange-50" : ""
                  }`}
                >
                  {renderOption(opt)}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ItinerarioForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    imagen_portada: "",
    fecha_inicio: "",
    fecha_fin: "",
    duracion_dias: "",
    precio: "",
    publico: true
  });
  const [paradas, setParadas] = useState([]);
  const [lugares, setLugares] = useState([]);
  const [talleres, setTalleres] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  
  // Search & filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFilter, setCategoriaFilter] = useState("");
  const [tipoFilter, setTipoFilter] = useState("lugar");
  const [expandedItem, setExpandedItem] = useState(null);

  // Calcular duración automáticamente
  useEffect(() => {
    if (form.fecha_inicio && form.fecha_fin) {
      const inicio = new Date(form.fecha_inicio);
      const fin = new Date(form.fecha_fin);
      const diffTime = fin - inicio;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      if (diffDays > 0) {
        setForm(prev => ({ ...prev, duracion_dias: diffDays.toString() }));
      }
    }
  }, [form.fecha_inicio, form.fecha_fin]);

  useEffect(() => {
    setLoadingData(true);
    Promise.all([
      api.get("/lugares/?limite=200"),
      api.get("/talleres/?limite=200"),
      api.get("/categorias/"),
    ])
      .then(([lugRes, talRes, catRes]) => {
        const lug = lugRes.data.data || [];
        const tal = talRes.data.data || [];
        setLugares(lug);
        setTalleres(tal);
        setCategorias(catRes.data.data || []);
        
        if (id) {
          return api.get(`/itinerarios/${id}`).then(res => ({ res, lug, tal }));
        }
        return Promise.resolve(null);
      })
      .then(data => {
        if (data) {
          const { res, lug, tal } = data;
          const it = res.data.data;
          setForm({
            titulo: it.titulo || "",
            descripcion: it.descripcion || "",
            imagen_portada: it.imagen_portada || "",
            fecha_inicio: it.fecha_inicio ? new Date(it.fecha_inicio).toISOString().split('T')[0] : "",
            fecha_fin: it.fecha_fin ? new Date(it.fecha_fin).toISOString().split('T')[0] : "",
            duracion_dias: it.duracion_dias?.toString() || "",
            precio: it.precio?.toString() || "",
            publica: it.publico
          });
          if (it.paradas?.length > 0) {
            const nuevasParadas = it.paradas.map(p => {
              if (p.lugar_id) {
                const lugar = lug.find(l => l.id === p.lugar_id);
                return {
                  tipo: "lugar",
                  lugar_id: p.lugar_id,
                  nombre: p.lugar_nombre || lugar?.nombre,
                  dia: p.dia,
                  orden: p.orden,
                  notas: p.notas || "",
                  categorias: lugar?.categorias || [],
                  imagen_portada: lugar?.imagen_portada
                };
              } else if (p.taller_id) {
                const taller = tal.find(t => t.id === p.taller_id);
                return {
                  tipo: "taller",
                  taller_id: p.taller_id,
                  nombre: p.taller_nombre || taller?.nombre,
                  dia: p.dia,
                  orden: p.orden,
                  notas: p.notas || "",
                  categorias: taller?.categorias || [],
                  imagen_portada: taller?.imagen_portada
                };
              }
              return null;
            }).filter(Boolean);
            setParadas(nuevasParadas);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoadingData(false));
  }, [id]);

  const filteredItems = (tipoFilter === "lugar" ? lugares : talleres).filter(item => {
    const matchesSearch = !searchTerm || 
      item.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !categoriaFilter || 
      item.categorias?.some(c => c.id === parseInt(categoriaFilter));
    
    return matchesSearch && matchesCategory;
  });

  function addParada(item, tipo) {
    const nueva = {
      tipo,
      lugar_id: tipo === "lugar" ? item.id : null,
      taller_id: tipo === "taller" ? item.id : null,
      nombre: item.nombre,
      dia: paradas.length + 1,
      orden: paradas.length + 1,
      notas: "",
      categorias: item.categorias || [],
      imagen_portada: item.imagen_portada,
      latitud: item.latitud,
      longitud: item.longitud,
    };
    setParadas([...paradas, nueva]);
    setExpandedItem(null);
  }

  function handleItemClick(item, tipo) {
    if (expandedItem?.id === item.id) {
      setExpandedItem(null);
    } else {
      setExpandedItem({ ...item, tipo });
    }
  }

  function removeParada(idx) {
    setParadas(prev => prev.filter((_, i) => i !== idx));
  }

  function updateParada(idx, campo, valor) {
    setParadas(prev => prev.map((p, i) => i === idx ? { ...p, [campo]: valor } : p));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.titulo.trim()) {
      alert("El título es obligatorio");
      return;
    }
    
    setLoading(true);
    try {
      const payload = {
        ...form,
        precio: form.precio || null,
        paradas: paradas.map((p, idx) => ({
          lugar_id: p.tipo === "lugar" ? p.lugar_id : null,
          taller_id: p.tipo === "taller" ? p.taller_id : null,
          dia: p.dia || idx + 1,
          orden: idx + 1,
          notas: p.notas,
        }))
      };
      
      if (id) {
        await api.put(`/itinerarios/${id}`, payload);
      } else {
        const res = await api.post("/itinerarios/", payload);
        navigate(`/itinerarios/${res.data.data.id}`);
        return;
      }
      navigate("/");
    } catch (err) {
      alert("Error al guardar");
    } finally {
      setLoading(false);
    }
  }

  if (loadingData) {
    return <div className="p-8 text-center">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-2"
          >
            <ChevronLeft className="w-5 h-5" />
            Volver
          </button>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Crear Nuevo Itinerario</h1>
            <span className="px-4 py-2 bg-orange-100 text-orange-700 rounded-full font-medium">
              {paradas.length} parada{paradas.length !== 1 ? 's' : ''} agregada{paradas.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Left */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Información básica</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título <span className="text-orange-500">*</span>
                  </label>
                  <input 
                    value={form.titulo} 
                    onChange={e => setForm({...form, titulo: e.target.value})}
                    placeholder="Ej: Cusco Imperial - 5 días"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                  <textarea 
                    value={form.descripcion} 
                    onChange={e => setForm({...form, descripcion: e.target.value})}
                    placeholder="Describe tu itinerario..."
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de inicio</label>
                    <input 
                      type="date" 
                      value={form.fecha_inicio} 
                      onChange={e => setForm({...form, fecha_inicio: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de fin</label>
                    <input 
                      type="date" 
                      value={form.fecha_fin} 
                      onChange={e => setForm({...form, fecha_fin: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                </div>

                {form.duracion_dias && (
                  <div className="text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
                    Duración calculada: <strong>{form.duracion_dias} día{parseInt(form.duracion_dias) > 1 ? 's' : ''}</strong>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={form.publico} 
                      onChange={e => setForm({...form, publico: e.target.checked})}
                      className="w-5 h-5 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <span className="font-medium text-gray-900">Itinerario público</span>
                      <p className="text-sm text-gray-500">Otros usuarios podrán verlo y replicarlo</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Add Stops Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Agregar paradas</h2>
              <p className="text-sm text-gray-500 mb-4">Busca y agrega lugares o talleres a tu itinerario</p>
              
              {/* Search Bar */}
              <div className="relative mb-4">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Buscar lugares..."
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              {/* Category Filters */}
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setCategoriaFilter("")}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                    !categoriaFilter 
                      ? "bg-orange-500 text-white" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Todas
                </button>
                {categorias.slice(0, 6).map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoriaFilter(cat.id.toString())}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      categoriaFilter === cat.id.toString()
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>

              {/* Type Toggle */}
              <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => setTipoFilter("lugar")}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${
                    tipoFilter === "lugar" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
                  }`}
                >
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Lugares
                </button>
                <button
                  type="button"
                  onClick={() => setTipoFilter("taller")}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${
                    tipoFilter === "taller" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
                  }`}
                >
                  <Star className="w-4 h-4 inline mr-2" />
                  Talleres
                </button>
              </div>

              {/* Results List */}
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {filteredItems.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No se encontraron resultados</p>
                ) : (
                  filteredItems.slice(0, 10).map((item, idx) => {
                    const yaAgregado = paradas.some(p => 
                      (p.tipo === "lugar" && p.lugar_id === item.id) ||
                      (p.tipo === "taller" && p.taller_id === item.id)
                    );
                    const isExpanded = expandedItem?.id === item.id && expandedItem?.tipo === tipoFilter;
                    const suggestions = isExpanded ? getSuggestionsForItem({ ...item, tipo: tipoFilter }, lugares, talleres, paradas) : [];
                    
                    return (
                      <div key={`${tipoFilter}-${item.id}-${idx}`}>
                        <div 
                          className={`flex gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition ${isExpanded ? 'rounded-b-none' : ''}`}
                        >
                          <div 
                            className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200 cursor-pointer"
                            onClick={() => handleItemClick(item, tipoFilter)}
                          >
                            {item.imagen_portada ? (
                              <img src={getImageUrl(item.imagen_portada)} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                {tipoFilter === "lugar" ? <MapPin className="w-8 h-8 text-gray-400" /> : <Star className="w-8 h-8 text-gray-400" />}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div 
                              className="cursor-pointer"
                              onClick={() => handleItemClick(item, tipoFilter)}
                            >
                              <h3 className="font-semibold text-gray-900">{item.nombre}</h3>
                              <p className="text-sm text-gray-500 flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {item.distrito || item.distrito_nombre}, {item.provincia || item.provincia_nombre}
                              </p>
                              {(item.calificacion || item.valoracion) && (
                                <p className="text-sm text-yellow-500 flex items-center gap-0.5 mt-1">
                                  ★ {(item.calificacion || item.valoracion || 0).toFixed(1)}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {item.categorias?.slice(0, 3).map((cat, catIdx) => (
                                <span key={cat.id || catIdx} className="px-2 py-0.5 bg-gray-200 text-gray-600 rounded-full text-xs">
                                  {cat.nombre}
                                </span>
                              ))}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => addParada(item, tipoFilter)}
                            disabled={yaAgregado}
                            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition ${
                              yaAgregado 
                                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                : "bg-orange-500 text-white hover:bg-orange-600"
                            }`}
                          >
                            <Plus className="w-5 h-5" />
                          </button>
                        </div>
                        {isExpanded && suggestions.length > 0 && (
                          <SugerenciasSection 
                            item={expandedItem}
                            suggestions={suggestions}
                            onAdd={addParada}
                            onClose={() => setExpandedItem(null)}
                          />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Added Stops */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Paradas agregadas</h3>
              
              {paradas.length === 0 ? (
                <div className="text-center py-8">
                  <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">No hay paradas agregadas</p>
                  <p className="text-sm text-gray-400">Busca y agrega lugares desde la izquierda</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {paradas.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl">
                      <div className="w-6 h-6 flex-shrink-0 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-xs">
                        {idx + 1}
                      </div>
                      <div className="w-8 h-8 flex-shrink-0 rounded overflow-hidden bg-gray-200">
                        {p.imagen_portada ? (
                          <img src={getImageUrl(p.imagen_portada)} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            {p.tipo === "lugar" ? <MapPin className="w-4 h-4 text-gray-400" /> : <Star className="w-4 h-4 text-gray-400" />}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-xs truncate">{p.nombre}</p>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                          p.tipo === "lugar" ? "bg-orange-100 text-orange-700" : "bg-purple-100 text-purple-700"
                        }`}>
                          {p.tipo === "lugar" ? "Lugar" : "Taller"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeParada(idx)}
                        className="flex-shrink-0 w-6 h-6 rounded-full hover:bg-orange-100 flex items-center justify-center text-orange-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-orange-500 text-white py-3 rounded-xl font-medium hover:bg-orange-600 disabled:opacity-50 transition"
              >
                {loading ? "Guardando..." : "Guardar Itinerario"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
