
// ============================================================
//  src/components/cards/TallerCard.jsx
// ============================================================
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { getImageUrl } from "../../utils/imageUtils";

export default function TallerCard({ taller }) {
  const navigate = useNavigate();
  const promedio = taller.calificacion_promedio || 0;
  const total = taller.total_resenas || 0;

  return (
    <div
      onClick={() => navigate(`/talleres/${taller.id}`)}
      className="cursor-pointer rounded-xl overflow-hidden border hover:shadow-md transition"
    >
      <div className="relative h-44 bg-gray-200">
        {taller.imagen_portada && (
          <img src={getImageUrl(taller.imagen_portada)} alt={taller.nombre}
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
        <h3 className="font-semibold text-gray-800 text-sm mb-0.5">{taller.nombre}</h3>
        <p className="text-xs text-gray-500 mb-1">📍 {taller.lugar_nombre || taller.departamento}</p>
        <div className="flex gap-3 text-xs text-gray-400">
          {taller.precio        && <span>S/ {taller.precio}</span>}
          {taller.duracion_horas && <span>⏱ {taller.duracion_horas}h</span>}
        </div>
      </div>
    </div>
  );
}