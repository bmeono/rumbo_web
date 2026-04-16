
// ============================================================
//  src/components/cards/ItinerarioCard.jsx
// ============================================================
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { ItineraryCardImage } from "../ui/ItineraryCardImage";

export default function ItinerarioCard({ itinerario, mostrarEditar = false }) {
  const navigate = useNavigate();
  const promedio = itinerario.calificacion_promedio || 0;
  const total = itinerario.total_resenas || 0;

  return (
    <div
      onClick={() => navigate(`/itinerarios/${itinerario.id}`)}
      className="cursor-pointer rounded-xl overflow-hidden border hover:shadow-md transition relative"
    >
      <div className="relative h-40 bg-gray-200">
        <ItineraryCardImage
          images={itinerario.imagenes_parada || itinerario.imagen_portada}
          alt={itinerario.titulo}
          className="w-full h-full"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 p-3">
          <h3 className="text-white font-semibold text-sm">{itinerario.titulo}</h3>
          <div className="flex gap-3 text-white/80 text-xs mt-0.5">
            <span>{itinerario.autor_nombre || itinerario.agencia_nombre}</span>
            <span>· {itinerario.total_paradas} parada{itinerario.total_paradas !== 1 ? "s" : ""}</span>
          </div>
        </div>
        <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
          ❤️ {itinerario.total_likes}
        </div>
        {promedio > 0 && (
          <div className="absolute top-2 left-2 bg-white/90 rounded-full px-2 py-0.5 text-xs flex items-center gap-1">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            <span className="font-semibold">{promedio.toFixed(1)}</span>
            <span className="text-gray-500">({total})</span>
          </div>
        )}
      </div>
      {mostrarEditar && (
        <div className="px-3 py-2 flex justify-end">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/itinerarios/editar/${itinerario.id}`); }}
            className="text-xs text-orange-500 hover:underline"
          >
            Editar
          </button>
        </div>
      )}
    </div>
  );
}
