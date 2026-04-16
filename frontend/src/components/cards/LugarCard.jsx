
// ============================================================
//  src/components/cards/LugarCard.jsx
// ============================================================
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { getImageUrl } from "../../utils/imageUtils";

export default function LugarCard({ lugar }) {
  const navigate = useNavigate();
  const promedio = lugar.calificacion_promedio || 0;
  const total = lugar.total_resenas || 0;

  return (
    <div
      onClick={() => navigate(`/lugares/${lugar.id}`)}
      className="cursor-pointer rounded-xl overflow-hidden border hover:shadow-md transition"
    >
      <div className="relative h-44 bg-gray-200">
        {lugar.imagen_portada && (
          <img src={getImageUrl(lugar.imagen_portada)} alt={lugar.nombre}
            className="w-full h-full object-cover" />
        )}
        {promedio > 0 && (
          <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            <span className="font-semibold">{promedio.toFixed(1)}</span>
            <span className="text-gray-500">({total})</span>
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-gray-800 text-sm mb-0.5">{lugar.nombre}</h3>
        <p className="text-xs text-gray-500">📍 {lugar.distrito || lugar.departamento}</p>
      </div>
    </div>
  );
}