// ============================================================
//  src/pages/auth/Registro.jsx
// ============================================================
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Registro() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tipoCuenta, setTipoCuenta] = useState("usuario");
  const [nombreEmpresa, setNombreEmpresa] = useState("");
  const [ruc, setRuc] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [sitioWeb, setSitioWeb] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { registro } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        nombre,
        email,
        password,
        rol: tipoCuenta,
      };
      if (tipoCuenta === "agencia") {
        payload.nombre_empresa = nombreEmpresa;
        payload.ruc = ruc;
        payload.telefono = telefono;
        payload.direccion = direccion;
        payload.sitio_web = sitioWeb;
      }
      await registro(payload);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al registrarse");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 max-h-[90vh] overflow-y-auto">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4 shadow-lg">
            R
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Crear Cuenta</h1>
          <p className="text-gray-500 mt-1">Únete a Rumbo</p>
        </div>

        {error && (
          <div className="bg-orange-50 text-orange-600 p-4 rounded-lg mb-4 text-sm border border-orange-200">
            {error}
          </div>
        )}

        {/* Account type selector */}
        <div className="mb-6">
          <label className="form-label">Tipo de cuenta</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTipoCuenta("usuario")}
              className={`p-3 rounded-xl border-2 transition text-center ${
                tipoCuenta === "usuario"
                  ? "border-orange-500 bg-orange-50 text-orange-700"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="text-2xl mb-1">👤</div>
              <div className="text-sm font-medium">Usuario</div>
            </button>
            <button
              type="button"
              onClick={() => setTipoCuenta("agencia")}
              className={`p-3 rounded-xl border-2 transition text-center ${
                tipoCuenta === "agencia"
                  ? "border-orange-500 bg-orange-50 text-orange-700"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="text-2xl mb-1">🏢</div>
              <div className="text-sm font-medium">Agencia</div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Nombre {tipoCuenta === "agencia" ? "representante" : ""}</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="input"
              placeholder={tipoCuenta === "agencia" ? "Nombre del representante" : "Tu nombre"}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="tu@email.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
            />
          </div>

          {/* Agencia extra fields */}
          {tipoCuenta === "agencia" && (
            <div className="space-y-4 pt-4 border-t border-gray-200">
              <div className="form-group">
                <label className="form-label">Nombre de la empresa</label>
                <input
                  type="text"
                  value={nombreEmpresa}
                  onChange={(e) => setNombreEmpresa(e.target.value)}
                  className="input"
                  placeholder="Agencia de Viajes XYZ"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">RUC</label>
                <input
                  type="text"
                  value={ruc}
                  onChange={(e) => setRuc(e.target.value)}
                  className="input"
                  placeholder="12345678901"
                  required
                  maxLength={11}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="input"
                  placeholder="+51 999 999 999"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Dirección</label>
                <input
                  type="text"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  className="input"
                  placeholder="Av. Principal 123, Lima"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sitio web (opcional)</label>
                <input
                  type="url"
                  value={sitioWeb}
                  onChange={(e) => setSitioWeb(e.target.value)}
                  className="input"
                  placeholder="https://miagencia.com"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 text-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Creando...
              </span>
            ) : tipoCuenta === "agencia" ? "Crear cuenta de agencia" : "Crear cuenta"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-500">
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}