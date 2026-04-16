from flask import Blueprint, request
from database.connection import ejecutar_query, ejecutar_comando
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido

paradas_bp = Blueprint("paradas", __name__)


@paradas_bp.route("/", methods=["GET"])
def listar():
    itinerario_id = request.args.get("itinerario_id")
    if not itinerario_id:
        return error("itinerario_id es requerido")
    sql = """
        SELECT p.id, p.dia, p.orden, p.hora_llegada, p.hora_salida, p.notas,
               l.id AS lugar_id, l.nombre AS lugar_nombre, l.imagen_portada
        FROM paradas p
        JOIN lugares l ON p.lugar_id = l.id
        WHERE p.itinerario_id = ?
        ORDER BY p.dia, p.orden
    """
    return ok(ejecutar_query(sql, [itinerario_id]))


@paradas_bp.route("/<int:id>", methods=["GET"])
def obtener(id):
    parada = ejecutar_query("SELECT * FROM paradas WHERE id = ?", [id], fetchall=False)
    if not parada:
        return error("Parada no encontrada", 404)
    return ok(parada)


@paradas_bp.route("/", methods=["POST"])
@login_requerido
def crear():
    body = request.get_json()
    nuevo_id = ejecutar_comando(
        """INSERT INTO paradas (itinerario_id, lugar_id, dia, orden, hora_llegada, hora_salida, notas)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        [
            body.get("itinerario_id"),
            body.get("lugar_id"),
            body.get("dia", 1),
            body.get("orden", 1),
            body.get("hora_llegada"),
            body.get("hora_salida"),
            body.get("notas"),
        ],
    )
    return ok({"id": nuevo_id}, "Parada creada", 201)


@paradas_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
def actualizar(id):
    body = request.get_json()
    ejecutar_comando(
        """UPDATE paradas SET dia=?, orden=?, hora_llegada=?, hora_salida=?, notas=?
           WHERE id=?""",
        [
            body.get("dia"),
            body.get("orden"),
            body.get("hora_llegada"),
            body.get("hora_salida"),
            body.get("notas"),
            id,
        ],
    )
    return ok(None, "Parada actualizada")


@paradas_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
def eliminar(id):
    ejecutar_comando("DELETE FROM paradas WHERE id = ?", [id])
    return ok(None, "Parada eliminada")
