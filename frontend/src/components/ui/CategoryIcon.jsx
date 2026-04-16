import {
  Landmark, BookOpen, TreePine, Mountain, UtensilsCrossed, Palette, Church, Waves,
  Building2, Tent, Camera, Star, MapPin, Palmtree, Banknote, Gem, Flame
} from "lucide-react";

export const ICON_MAP = {
  // Text icons from database
  landmark: Landmark,
  scroll: BookOpen,
  tree: TreePine,
  mountain: Mountain,
  utensils: UtensilsCrossed,
  palette: Palette,
  church: Church,
  waves: Waves,
  building: Building2,
  tent: Tent,
  camera: Camera,
  star: Star,
  mapPin: MapPin,
  palmtree: Palmtree,
  banknote: Banknote,
  gem: Gem,
  flame: Flame,
};

const CATEGORY_ICONS = {
  Cultural: { icon: Landmark, defaultColor: "#8B5CF6" },
  Historico: { icon: BookOpen, defaultColor: "#F59E0B" },
  Naturaleza: { icon: TreePine, defaultColor: "#10B981" },
  Aventura: { icon: Mountain, defaultColor: "#EF4444" },
  Gastronomico: { icon: UtensilsCrossed, defaultColor: "#F97316" },
  Artesanal: { icon: Palette, defaultColor: "#EC4899" },
  Religioso: { icon: Church, defaultColor: "#6366F1" },
  Playa: { icon: Waves, defaultColor: "#0EA5E9" },
};

const CATEGORY_COLORS = {
  Cultural: "#8B5CF6",
  Historico: "#F59E0B",
  Naturaleza: "#10B981",
  Aventura: "#EF4444",
  Gastronomico: "#F97316",
  Artesanal: "#EC4899",
  Religioso: "#6366F1",
  Playa: "#0EA5E9",
};

export function CategoryIcon({ nombre, icono, size = 20, className = "", style = {} }) {
  let IconComponent = Landmark;
  let color = CATEGORY_COLORS[nombre] || "#6B7280";
  
  // Si icono es texto (landmark, scroll, etc), buscar en el mapa
  if (icono && ICON_MAP[icono]) {
    IconComponent = ICON_MAP[icono];
  } else if (nombre && CATEGORY_ICONS[nombre]) {
    IconComponent = CATEGORY_ICONS[nombre].icon;
    color = CATEGORY_COLORS[nombre] || color;
  }
  
  return (
    <IconComponent 
      size={size} 
      style={{ color, ...style }} 
      className={className} 
    />
  );
}

export function CategoryBadge({ nombre, icono, color, size = "sm" }) {
  const bgColor = color || CATEGORY_COLORS[nombre] || "#6B7280";
  const IconComponent = icono && ICON_MAP[icono] 
    ? ICON_MAP[icono] 
    : (CATEGORY_ICONS[nombre]?.icon || Landmark);
  
  const padding = size === "sm" ? "px-2 py-1" : "px-3 py-1.5";
  const textSize = size === "sm" ? "text-xs" : "text-sm";
  
  return (
    <span 
      className={`${padding} ${textSize} text-white rounded-full font-medium flex items-center gap-1.5`}
      style={{ backgroundColor: bgColor }}
    >
      <IconComponent size={size === "sm" ? 12 : 16} style={{ color: "white" }} />
      {nombre}
    </span>
  );
}

export { CATEGORY_COLORS, CATEGORY_ICONS };
