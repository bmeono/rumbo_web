// ============================================================
//  src/services/api.js  —  Instancia base de Axios
// ============================================================
/* 
 * Este archivo maneja TODAS las peticiones HTTP al backend.
 * Flujo del token:
 * 1. Usuario hace login → AuthContext guarda token en localStorage
 * 2. Cualquier peticion → este interceptor obtiene token de localStorage
 * 3. Token se añade como header "Authorization: Bearer <token>"
 * 4. Backend verifica el token con JWT_SECRET
 */
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const IMAGES_URL = API_URL;

// Crear instancia de axios con la URL base
const api = axios.create({
  baseURL: `${API_URL}/api`,  // Todas las peticiones van a /api/...
  timeout: 10000,
});

// ====================================================================
// INTERCEPTOR DE REQUEST - Se ejecuta ANTES de cada peticion
// ====================================================================
// Aquí es donde se añade el token de autenticación
function getToken() {
  // Lee el token de localStorage (donde AuthContext lo guarda tras hacer login)
  try {
    return localStorage.getItem("token");  // "token" es la key guardada en AuthContext
  } catch (e) {
    console.error("[API] Error accessing localStorage:", e);
    return null;
  }
}

// Se ejecuta antes de cada request
api.interceptors.request.use((config) => {
  const token = getToken();
  
  if (token) {
    // ✅ Token encontrado - añadir al header
    // El backend espera: "Authorization: Bearer eyJhbGci..."
    config.headers['Authorization'] = `Bearer ${token}`;
    console.log("[API] ✅ Token encontrado y añadido al request");
  } else {
    // ❌ No hay token - peticion sin autenticar
    console.log("[API] ❌ NO hay token - peticion NO autenticada");
  }
  
  return config;
});

// ====================================================================
// INTERCEPTOR DE RESPONSE - Se ejecuta DESPUES de cada respuesta
// ====================================================================
// Manejo de errores, especialmente 401 (no autorizado)
api.interceptors.response.use(
  (response) => response,  // Si todo bien, retornar respuesta normalmente
  
  (error) => {
    // Si hubo error en la respuesta
    if (error.response?.status === 401) {
      // 401 = Token inválido o expirado
      const token = getToken();
      if (!token) {
        console.warn("[API] ❌ 401 - No hay token en localStorage. Usuario debe hacer login.");
      } else {
        console.warn("[API] ❌ 401 - Token EXISTE pero el backend lo rechazó (inválido/expirado)");
      }
    }
    return Promise.reject(error);  // Re-lanzar el error para que quien llamó pueda manejarlo
  }
);

export default api;