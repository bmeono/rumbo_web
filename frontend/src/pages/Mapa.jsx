import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom icons
const lugarIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const tallerIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function Mapa() {
  const [lugares, setLugares] = useState([]);
  const [talleres, setTalleres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLugares, setShowLugares] = useState(true);
  const [showTalleres, setShowTalleres] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/lugares/?limite=200"),
      api.get("/talleres/?limite=200"),
    ])
      .then(([lugRes, talRes]) => {
        setLugares(lugRes.data.data || []);
        setTalleres(talRes.data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const lugaresConCoords = lugares.filter(l => l.latitud && l.longitud && showLugares);
  const talleresConCoords = talleres.filter(t => t.latitud && t.longitud && showTalleres);
  const totalMarkers = lugaresConCoords.length + talleresConCoords.length;
  
  const center = [-9.19, -75.0152];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-96">
        <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Mapa</h1>
          <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
            {totalMarkers} ubicaciones
          </span>
        </div>
        
        {/* Filtros */}
        <div className="flex gap-3">
          <button
            onClick={() => setShowLugares(!showLugares)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
              showLugares
                ? "bg-orange-500 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            <span className="w-3 h-3 bg-orange-500 rounded-full"></span>
            Lugares ({lugaresConCoords.length})
          </button>
          <button
            onClick={() => setShowTalleres(!showTalleres)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
              showTalleres
                ? "bg-purple-500 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
            Talleres ({talleresConCoords.length})
          </button>
        </div>
      </div>

      {totalMarkers === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow-sm text-center">
          <p className="text-gray-500">No hay ubicaciones con coordenadas registradas.</p>
        </div>
      ) : (
        <>
          {/* Mapa interactivo */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
            <div className="h-[500px]">
              <MapContainer
                center={center}
                zoom={5}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* Marcadores de lugares */}
                {lugaresConCoords.map(lugar => (
                  <Marker
                    key={`lugar-${lugar.id}`}
                    position={[parseFloat(lugar.latitud), parseFloat(lugar.longitud)]}
                    icon={lugarIcon}
                  >
                    <Popup>
                      <div className="min-w-[200px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                          <span className="text-xs text-orange-600 font-medium">Lugar</span>
                        </div>
                        <h3 className="font-bold text-gray-900">{lugar.nombre}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {lugar.distrito}, {lugar.provincia}
                        </p>
                        <Link
                          to={`/lugares/${lugar.id}`}
                          className="inline-block mt-2 text-sm text-orange-500 hover:text-orange-600 font-medium"
                        >
                          Ver detalles →
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {/* Marcadores de talleres */}
                {talleresConCoords.map(taller => (
                  <Marker
                    key={`taller-${taller.id}`}
                    position={[parseFloat(taller.latitud), parseFloat(taller.longitud)]}
                    icon={tallerIcon}
                  >
                    <Popup>
                      <div className="min-w-[200px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                          <span className="text-xs text-purple-600 font-medium">Taller</span>
                        </div>
                        <h3 className="font-bold text-gray-900">{taller.nombre}</h3>
                        {taller.tipo_taller && (
                          <span className="inline-block px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs mt-1">
                            {taller.tipo_taller}
                          </span>
                        )}
                        <p className="text-sm text-gray-600 mt-2">
                          {[taller.distrito_nombre, taller.provincia_nombre].filter(Boolean).join(", ")}
                        </p>
                        <Link
                          to={`/talleres/${taller.id}`}
                          className="inline-block mt-2 text-sm text-purple-500 hover:text-purple-600 font-medium"
                        >
                          Ver detalles →
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>

          {/* Lista de ubicaciones */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lugares */}
            {showLugares && lugaresConCoords.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 bg-orange-500 rounded-full"></span>
                  Lugares ({lugaresConCoords.length})
                </h2>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {lugaresConCoords.map(l => (
                    <Link
                      key={l.id}
                      to={`/lugares/${l.id}`}
                      className="p-3 bg-gray-50 rounded-lg hover:bg-orange-50 transition flex items-center gap-3"
                    >
                      <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                        📍
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{l.nombre}</p>
                        <p className="text-xs text-gray-500">
                          {l.distrito}, {l.provincia}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Talleres */}
            {showTalleres && talleresConCoords.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
                  Talleres ({talleresConCoords.length})
                </h2>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {talleresConCoords.map(t => (
                    <Link
                      key={t.id}
                      to={`/talleres/${t.id}`}
                      className="p-3 bg-gray-50 rounded-lg hover:bg-purple-50 transition flex items-center gap-3"
                    >
                      <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-500">
                        🎨
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">{t.nombre}</p>
                        <p className="text-xs text-gray-500">
                          {[t.distrito_nombre, t.provincia_nombre].filter(Boolean).join(", ")}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
