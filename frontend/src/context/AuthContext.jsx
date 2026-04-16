
// ============================================================
//  src/context/AuthContext.jsx
// ============================================================
import { createContext, useContext, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try {
      const guardado = localStorage.getItem("usuario");
      return guardado && guardado !== "undefined" ? JSON.parse(guardado) : null;
    } catch {
      return null;
    }
  });

  async function login(email, password) {
    const res = await authService.login({ email, password });
    const data = res.data?.data;
    if (data?.token && data?.usuario) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      setUsuario(data.usuario);
      return data;
    }
    throw new Error("Respuesta inválida del servidor");
  }

  async function registro(payload) {
    const { nombre, email, password, rol, ...rest } = payload;
    const res = await authService.registro({ nombre, email, password, rol, ...rest });
    const data = res.data?.data;
    localStorage.setItem("token", data.token);
    localStorage.setItem("usuario", JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data;
  }

  async function loginGoogle(tokenGoogle) {
    const res = await authService.loginGoogle({ token: tokenGoogle });
    const data = res.data?.data;
    localStorage.setItem("token", data.token);
    localStorage.setItem("usuario", JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data;
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, registro, loginGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
