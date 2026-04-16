
# ============================================================
#  backend/routes/alertas.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_query, ejecutar_comando
from utils.response_helper import ok
from middlewares.auth_middleware import login_requerido

alertas_bp = Blueprint("alertas", __name__)

@alertas_bp.route("/", methods=["GET"])
@login_requerido
def listar():
    sql = """
        SELECT TOP 30 id, tipo, mensaje, leida, referencia_id, referencia_tipo, creado_en
        FROM alertas WHERE usuario_id = ? ORDER BY creado_en DESC
    """
    return ok(ejecutar_query(sql, [request.usuario_id]))

@alertas_bp.route("/<int:id>/leer", methods=["PUT"])
@login_requerido
def marcar_leida(id):
    ejecutar_comando("UPDATE alertas SET leida = 1 WHERE id = ? AND usuario_id = ?",
                     [id, request.usuario_id])
    return ok(None)

@alertas_bp.route("/leer-todas", methods=["PUT"])
@login_requerido
def leer_todas():
    ejecutar_comando("UPDATE alertas SET leida = 1 WHERE usuario_id = ?", [request.usuario_id])
    return ok(None)

