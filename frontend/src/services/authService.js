// ============================================================
//  src/services/authService.js
// ============================================================
import api from "./api";

const authService = {
  login:    (data) => api.post("/auth/login", data),
  registro: (data) => api.post("/auth/registro", data),
  loginGoogle: (data) => api.post("/auth/google/verificar", data),
};

export default authService;
