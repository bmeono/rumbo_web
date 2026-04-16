
# ============================================================
#  backend/routes/favoritos.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_query, ejecutar_comando
from utils.response_helper import ok
from middlewares.auth_middleware import login_requerido

favoritos_bp = Blueprint("favoritos", __name__)

@favoritos_bp.route("/lugares", methods=["GET"])
@login_requerido
def mis_lugares():
    sql = """
        SELECT vl.id, vl.nombre, vl.imagen_portada, vl.departamento, vl.calificacion_promedio
        FROM favoritos_lugar fl JOIN vw_lugares vl ON vl.id = fl.lugar_id
        WHERE fl.usuario_id = ? ORDER BY fl.creado_en DESC
    """
    return ok(ejecutar_query(sql, [request.usuario_id]))

@favoritos_bp.route("/lugar/<int:lugar_id>", methods=["POST"])
@login_requerido
def agregar_lugar(lugar_id):
    existe = ejecutar_query("SELECT 1 FROM favoritos_lugar WHERE usuario_id=? AND lugar_id=?",
                            [request.usuario_id, lugar_id], fetchall=False)
    if not existe:
        ejecutar_comando("INSERT INTO favoritos_lugar (usuario_id, lugar_id) VALUES (?,?)",
                         [request.usuario_id, lugar_id])
    return ok(None)

@favoritos_bp.route("/lugar/<int:lugar_id>", methods=["DELETE"])
@login_requerido
def quitar_lugar(lugar_id):
    ejecutar_comando("DELETE FROM favoritos_lugar WHERE usuario_id=? AND lugar_id=?",
                     [request.usuario_id, lugar_id])
    return ok(None)
