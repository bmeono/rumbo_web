# ============================================================
#  backend/routes/tipos_taller.py
# ============================================================
from flask import Blueprint
from database.connection import ejecutar_query
from utils.response_helper import ok

tipos_taller_bp = Blueprint("tipos_taller", __name__)


@tipos_taller_bp.route("/", methods=["GET"])
def listar():
    sql = "SELECT id, nombre, icono, color FROM tipos_taller WHERE activo = 1 ORDER BY orden"
    return ok(ejecutar_query(sql))
