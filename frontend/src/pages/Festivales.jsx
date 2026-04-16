import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Search, Filter, MapPin, ChevronLeft } from "lucide-react";
import api from "../services/api";
import FestivalCard from "../components/cards/FestivalCard";

const MESES = [
  { num: 1, nombre: "Enero" },
  { num: 2, nombre: "Febrero" },
  { num: 3, nombre: "Marzo" },
  { num: 4, nombre: "Abril" },
  { num: 5, nombre: "Mayo" },
  { num: 6, nombre: "Junio" },
  { num: 7, nombre: "Julio" },
  { num: 8, nombre: "Agosto" },
  { num: 9, nombre: "Septiembre" },
  { num: 10, nombre: "Octubre" },
  { num: 11, nombre: "Noviembre" },
  { num: 12, nombre: "Diciembre" },
];

const TIPOS = [
  { value: "", label: "Todos los tipos" },
  { value: "cultural", label: "Cultural" },
  { value: "religious", label: "Religioso" },
  { value: "gastronomic", label: "Gastronómico" },
  { value: "folkloric", label: "Folklórico" },
];

export default function Festivales() {
  const [festivales, setFestivales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState({ mes: "", tipo: "", q: "" });

  useEffect(() => {
    cargarFestivales();
  }, [filtro]);

  async function cargarFestivales() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtro.mes) params.set("mes", filtro.mes);
      if (filtro.tipo) params.set("tipo", filtro.tipo);
      if (filtro.q) params.set("q", filtro.q);

      const res = await api.get(`/festivales/?${params.toString()}`);
      setFestivales(res.data.data || []);
    } catch (err) {
      console.error("Error cargando festivales:", err);
    } finally {
      setLoading(false);
    }
  }

  const mesesAgrupados = MESES.map((m) => ({
    ...m,
    festivales: festivales.filter((f) => f.mes === m.num),
  })).filter((m) => m.festivales.length > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-1 text-white/80 hover:text-white mb-4">
            <ChevronLeft size={20} />
            Volver al inicio
          </Link>
          <h1 className="text-4xl font-bold mb-2">🎭 Festivales y Festividades</h1>
          <p className="text-white/90 text-lg">
            Descubre las celebraciones más importantes del Perú
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Filtros */}
        <div className="bg-white rounded-xl p-4 mb-8 shadow-sm">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar festival..."
                  value={filtro.q}
                  onChange={(e) => setFiltro({ ...filtro, q: e.target.value })}
                  className="w-full h-11 pl-10 pr-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
            <select
              value={filtro.mes}
              onChange={(e) => setFiltro({ ...filtro, mes: e.target.value })}
              className="h-11 px-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Todos los meses</option>
              {MESES.map((m) => (
                <option key={m.num} value={m.num}>{m.nombre}</option>
              ))}
            </select>
            <select
              value={filtro.tipo}
              onChange={(e) => setFiltro({ ...filtro, tipo: e.target.value })}
              className="h-11 px-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {TIPOS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Lista de festivales */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : festivales.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl">
            <Calendar size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">No se encontraron festivales</p>
          </div>
        ) : (
          <div className="space-y-10">
            {mesesAgrupados.length > 0 ? (
              mesesAgrupados.map((mes) => (
                <section key={mes.num}>
                  <div className="flex items-center gap-3 mb-4">
                    <Calendar className="text-orange-500" size={28} />
                    <h2 className="text-2xl font-bold text-gray-900">{mes.nombre}</h2>
                    <span className="text-gray-400 text-sm">({mes.festivales.length})</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {mes.festivales.map((f) => (
                      <FestivalCard key={f.id} festival={f} />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {festivales.map((f) => (
                  <FestivalCard key={f.id} festival={f} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
