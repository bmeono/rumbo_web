# ============================================================
#  backend/routes/buscar.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_sp
from utils.response_helper import ok

buscar_bp = Blueprint("buscar", __name__)


@buscar_bp.route("/", methods=["GET"])
def buscar():
    q = request.args.get("q", "").strip()
    if not q or len(q) < 2:
        return ok([])

    limite = int(request.args.get("limite", 10))
    results = ejecutar_sp("sp_buscar", [q, limite])

    if not results:
        return ok([])

    return ok(results)
