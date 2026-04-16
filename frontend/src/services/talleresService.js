// ============================================================
//  src/services/talleresService.js
// ============================================================
import api from "./api";

const talleresService = {
  listar:    (params) => api.get("/talleres/", { params }),
  obtener:   (id)     => api.get(`/talleres/${id}`),
  crear:     (data)   => api.post("/talleres/", data),
  actualizar:(id, d)  => api.put(`/talleres/${id}`, d),
  eliminar:  (id)     => api.delete(`/talleres/${id}`),
  resenas:   (id)     => api.get(`/talleres/${id}/resenas`),
};

export default talleresService;
