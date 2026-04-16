// ============================================================
//  src/services/itinerariosService.js
// ============================================================
import api from "./api";

const itinerariosService = {
  listar:          (params) => api.get("/itinerarios/", { params }),
  misItinerarios:  ()       => api.get("/itinerarios/mis-itinerarios"),
  obtener:         (id)     => api.get(`/itinerarios/${id}`),
  crear:           (data)   => api.post("/itinerarios/", data),
  actualizar:      (id, d)  => api.put(`/itinerarios/${id}`, d),
  eliminar:        (id)     => api.delete(`/itinerarios/${id}`),
  toggleLike:      (id)     => api.post(`/itinerarios/${id}/like`),
};

export default itinerariosService;
