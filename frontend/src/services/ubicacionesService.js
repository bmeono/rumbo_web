
// ============================================================
//  src/services/ubicacionesService.js
// ============================================================
import api from "./api";

const ubicacionesService = {
  departamentos: ()         => api.get("/ubicaciones/departamentos"),
  provincias:    (deptoId)  => api.get("/ubicaciones/provincias", { params: { departamento_id: deptoId } }),
  distritos:     (provId)   => api.get("/ubicaciones/distritos",  { params: { provincia_id: provId } }),
};

export default ubicacionesService;