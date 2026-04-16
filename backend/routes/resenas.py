# ============================================================
#  backend/routes/resenas.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_sp
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido

resenas_bp = Blueprint("resenas", __name__)


def parse_resenas_result(result):
    """Parse stored procedure result: detect if first set is reviews or stats."""
    if not isinstance(result, list):
        return [], {"promedio": 0, "total": 0}

    if len(result) >= 2:
        resenas = result[0] if result[0] else []
        stats = result[1][0] if result[1] else {"promedio": 0, "total": 0}
    elif len(result) == 1:
        first = result[0]
        if first and isinstance(first, list) and len(first) > 0:
            if "id" in first[0]:
                resenas = first
                stats = {"promedio": 0, "total": 0}
            else:
                resenas = []
                stats = first[0] if first else {"promedio": 0, "total": 0}
        else:
            resenas = []
            stats = {"promedio": 0, "total": 0}
    else:
        resenas = []
        stats = {"promedio": 0, "total": 0}

    return resenas, stats


@resenas_bp.route("/lugar/<int:lugar_id>", methods=["GET"])
def get_resenas_lugar(lugar_id):
    result = ejecutar_sp("sp_resenas_lugar", [lugar_id])
    resenas, stats = parse_resenas_result(result)

    return ok(
        {
            "resenas": resenas,
            "promedio": round(stats["promedio"], 1) if stats.get("promedio") else 0,
            "total": stats.get("total", 0),
        }
    )


@resenas_bp.route("/lugar/<int:lugar_id>", methods=["POST"])
@login_requerido
def crear_resena_lugar(lugar_id):
    body = request.get_json()
    cal = body.get("calificacion")

    if not cal or not (1 <= int(cal) <= 5):
        return error("Calificación debe ser entre 1 y 5")

    result = ejecutar_sp(
        "sp_crear_resena_lugar",
        [lugar_id, request.usuario_id, int(cal), body.get("comentario")],
    )

    estado = result[0]["estado"] if result else "creada"
    return ok(None, f"Reseña {estado}")


@resenas_bp.route("/taller/<int:taller_id>", methods=["GET"])
def get_resenas_taller(taller_id):
    result = ejecutar_sp("sp_resenas_taller", [taller_id])
    resenas, stats = parse_resenas_result(result)

    return ok(
        {
            "resenas": resenas,
            "promedio": round(stats["promedio"], 1) if stats.get("promedio") else 0,
            "total": stats.get("total", 0),
        }
    )


@resenas_bp.route("/taller/<int:taller_id>", methods=["POST"])
@login_requerido
def crear_resena_taller(taller_id):
    body = request.get_json()
    cal = body.get("calificacion")

    if not cal or not (1 <= int(cal) <= 5):
        return error("Calificación debe ser entre 1 y 5")

    result = ejecutar_sp(
        "sp_crear_resena_taller",
        [taller_id, request.usuario_id, int(cal), body.get("comentario")],
    )

    estado = result[0]["estado"] if result else "creada"
    return ok(None, f"Reseña {estado}")


@resenas_bp.route("/itinerario/<int:itinerario_id>", methods=["GET"])
def get_resenas_itinerario(itinerario_id):
    result = ejecutar_sp("sp_resenas_itinerario", [itinerario_id])
    resenas, stats = parse_resenas_result(result)

    return ok(
        {
            "resenas": resenas,
            "promedio": round(stats["promedio"], 1) if stats.get("promedio") else 0,
            "total": stats.get("total", 0),
        }
    )


@resenas_bp.route("/itinerario/<int:itinerario_id>", methods=["POST"])
@login_requerido
def crear_resena_itinerario(itinerario_id):
    body = request.get_json()
    cal = body.get("calificacion")

    if not cal or not (1 <= int(cal) <= 5):
        return error("Calificación debe ser entre 1 y 5")

    result = ejecutar_sp(
        "sp_crear_resena_itinerario",
        [itinerario_id, request.usuario_id, int(cal), body.get("comentario")],
    )

    estado = result[0]["estado"] if result else "creada"
    return ok(None, f"Reseña {estado}")
