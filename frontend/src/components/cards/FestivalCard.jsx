import { Link } from "react-router-dom";
import { Calendar, MapPin, Star } from "lucide-react";
import { getImageUrl } from "../../utils/imageUtils";

const TIPOS = {
  cultural: { label: "Cultural", color: "bg-purple-100 text-purple-700" },
  religious: { label: "Religioso", color: "bg-blue-100 text-blue-700" },
  gastronomic: { label: "Gastronómico", color: "bg-orange-100 text-orange-700" },
  folkloric: { label: "Folklórico", color: "bg-green-100 text-green-700" },
};

const MESES = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

export default function FestivalCard({ festival }) {
  const tipo = TIPOS[festival.tipo] || { label: festival.tipo, color: "bg-gray-100 text-gray-700" };
  const mes = festival.mes ? MESES[festival.mes - 1] : null;
  const imagen = festival.foto_principal || festival.imagen_portada;
  const ubicacion = festival.ubicacion || (festival.distrito ? `${festival.distrito}, ${festival.provincia}` : null);

  return (
    <Link to={`/festivales/${festival.id}`} className="card block">
      <div className="h-48 bg-gradient-to-br from-yellow-400 to-orange-500 relative overflow-hidden">
        {imagen ? (
          <img 
            src={getImageUrl(imagen)} 
            alt={festival.nombre}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl text-white/50">
            🎭
          </div>
        )}
        {mes && (
          <div className="absolute top-3 left-3 bg-white/90 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
            <Calendar size={14} />
            {mes} · {festival.anio || "2024"}
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${tipo.color}`}>
            {tipo.label}
          </span>
        </div>
        {festival.duracion_dias > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/70 text-white px-2 py-1 rounded-full text-xs">
            {festival.duracion_dias} días
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">{festival.nombre}</h3>
        {ubicacion && (
          <p className="text-gray-500 text-sm mb-2 flex items-center gap-1">
            <MapPin size={14} />
            {ubicacion}
          </p>
        )}
        <p className="text-gray-600 text-sm line-clamp-2">{festival.descripcion}</p>
      </div>
    </Link>
  );
}
