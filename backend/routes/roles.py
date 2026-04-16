# ============================================================
#  backend/routes/roles.py
# ============================================================
from flask import Blueprint
from database.connection import ejecutar_query
from utils.response_helper import ok
from middlewares.auth_middleware import login_requerido, solo_admin

roles_bp = Blueprint("roles", __name__)


@roles_bp.route("/", methods=["GET"])
@login_requerido
def listar():
    return ok(ejecutar_query("SELECT id, nombre FROM roles ORDER BY id"))
