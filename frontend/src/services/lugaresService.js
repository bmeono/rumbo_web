// ============================================================
//  src/services/lugaresService.js
// ============================================================
import api from "./api";

const lugaresService = {
  listar:         (params) => api.get("/lugares/", { params }),
  obtener:        (id)     => api.get(`/lugares/${id}`),
  crear:          (data)   => api.post("/lugares/", data),
  actualizar:     (id, d)  => api.put(`/lugares/${id}`, d),
  eliminar:       (id)     => api.delete(`/lugares/${id}`),
  resenas:        (id)     => api.get(`/lugares/${id}/resenas`),
  categorias:     ()       => api.get("/lugares/categorias"),
  agregarFavorito:(id)     => api.post(`/favoritos/lugar/${id}`),
  quitarFavorito: (id)     => api.delete(`/favoritos/lugar/${id}`),
};

export default lugaresService;