# ============================================================
#  backend/app.py  —  Entry point Flask
# ============================================================
import os
from flask import Flask, send_from_directory, make_response, request

app = Flask(__name__)


# Middleware global para CORS - solo after_request
@app.after_request
def after_request(response):
    # Solo agregar headers CORS para rutas de API
    if request.path.startswith("/api/") or request.path.startswith("/upload"):
        # Limpiar headers existentes para evitar duplicados
        if "Access-Control-Allow-Origin" in response.headers:
            del response.headers["Access-Control-Allow-Origin"]

        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add(
            "Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH"
        )
        response.headers.add(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization, X-Requested-With, Accept",
        )
        response.headers.add("Access-Control-Max-Age", "3600")
    return response


# Manejo de preflight OPTIONS
@app.route("/<path:path>", methods=["OPTIONS"])
@app.route("/", methods=["OPTIONS"])
def options_handler(path=None):
    response = make_response()
    if request.path.startswith("/api/") or request.path.startswith("/upload"):
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add(
            "Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH"
        )
        response.headers.add(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization, X-Requested-With, Accept",
        )
        response.headers.add("Access-Control-Max-Age", "3600")
    return response


@app.after_request
def after_request(response):
    if request.path.startswith("/api/") or request.path.startswith("/upload"):
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add(
            "Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH"
        )
        response.headers.add(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization, X-Requested-With, Accept",
        )
        response.headers.add("Access-Control-Max-Age", "3600")
    return response


# Importar rutas después de crear app
from routes.auth import auth_bp
from routes.usuarios import usuarios_bp
from routes.ubicaciones import ubicaciones_bp
from routes.lugares import lugares_bp
from routes.categorias import categorias_bp
from routes.itinerarios import itinerarios_bp
from routes.paradas import paradas_bp
from routes.agencias import agencias_bp
from routes.talleres import talleres_bp
from routes.resenas import resenas_bp
from routes.favoritos import favoritos_bp
from routes.alertas import alertas_bp
from routes.upload import upload_bp
from routes.sugerencias import sugerencias_bp
from routes.roles import roles_bp
from routes.tipos_taller import tipos_taller_bp
from routes.buscar import buscar_bp
from routes.festivales import festivales_bp
from routes.tours import tours_bp
from routes.solicitudes_tour import solicitudes_bp


# Servir archivos subidos
@app.route("/uploads/<path:filename>")
def servir_uploads(filename):
    return send_from_directory(
        os.path.join(os.path.dirname(__file__), "uploads"), filename
    )


# Registrar blueprints (prefijos de URL)
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(usuarios_bp, url_prefix="/api/usuarios")
app.register_blueprint(ubicaciones_bp, url_prefix="/api/ubicaciones")
app.register_blueprint(lugares_bp, url_prefix="/api/lugares")
app.register_blueprint(categorias_bp, url_prefix="/api/categorias")
app.register_blueprint(itinerarios_bp, url_prefix="/api/itinerarios")
app.register_blueprint(paradas_bp, url_prefix="/api/paradas")
app.register_blueprint(agencias_bp, url_prefix="/api/agencias")
app.register_blueprint(talleres_bp, url_prefix="/api/talleres")
app.register_blueprint(resenas_bp, url_prefix="/api/resenas")
app.register_blueprint(favoritos_bp, url_prefix="/api/favoritos")
app.register_blueprint(alertas_bp, url_prefix="/api/alertas")
app.register_blueprint(upload_bp, url_prefix="/api/upload")
app.register_blueprint(sugerencias_bp, url_prefix="/api/sugerencias")
app.register_blueprint(roles_bp, url_prefix="/api/roles")
app.register_blueprint(tipos_taller_bp, url_prefix="/api/tipos-taller")
app.register_blueprint(buscar_bp, url_prefix="/api/buscar")
app.register_blueprint(festivales_bp, url_prefix="/api/festivales")
app.register_blueprint(tours_bp, url_prefix="/api/tours")
app.register_blueprint(solicitudes_bp, url_prefix="/api/solicitudes-tour")

if __name__ == "__main__":
    app.run(debug=True, port=5000)
