# ============================================================
#  backend/routes/festivales.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_query, ejecutar_comando, insertar_y_obtener_id
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido, solo_admin

festivales_bp = Blueprint("festivales", __name__)


@festivales_bp.route("/", methods=["GET"])
def listar():
    limite = int(request.args.get("limite", 50))
    mes = request.args.get("mes")
    tipo = request.args.get("tipo")
    q = request.args.get("q", "")

    sql = f"SELECT TOP {limite} * FROM vw_festivales WHERE 1=1"
    params = []

    if mes:
        sql += " AND mes = ?"
        params.append(int(mes))

    if tipo:
        sql += " AND tipo = ?"
        params.append(tipo)

    if q:
        sql += " AND (nombre LIKE ? OR descripcion LIKE ? OR tipo LIKE ?)"
        params.extend([f"%{q}%", f"%{q}%", f"%{q}%"])

    sql += " ORDER BY mes, nombre"

    return ok(ejecutar_query(sql, params))


@festivales_bp.route("/<int:id>", methods=["GET"])
def obtener(id):
    fest = ejecutar_query(
        "SELECT * FROM vw_festivales WHERE id = ?", [id], fetchall=False
    )
    if not fest:
        return error("Festival no encontrado", 404)
    return ok(fest)


@festivales_bp.route("/", methods=["POST"])
@login_requerido
@solo_admin
def crear():
    body = request.get_json()

    nuevo_id = insertar_y_obtener_id(
        """INSERT INTO festivales (nombre, descripcion, tipo, mes, anio, duracion_dias,
           distrito_id, latitud, longitud, fuente, observaciones, foto_principal, fotos_adicionales)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("tipo"),
            body.get("mes"),
            body.get("anio"),
            body.get("duracion_dias", 1),
            body.get("distrito_id"),
            body.get("latitud"),
            body.get("longitud"),
            body.get("fuente"),
            body.get("observaciones"),
            body.get("foto_principal"),
            body.get("fotos_adicionales"),
        ],
    )
    return ok({"id": nuevo_id}, "Festival creado", 201)


@festivales_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
@solo_admin
def actualizar(id):
    body = request.get_json()
    ejecutar_comando(
        """UPDATE festivales SET nombre=?, descripcion=?, tipo=?, mes=?, anio=?, duracion_dias=?,
           distrito_id=?, latitud=?, longitud=?, fuente=?, observaciones=?,
           foto_principal=?, fotos_adicionales=?, activo=1
           WHERE id=?""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("tipo"),
            body.get("mes"),
            body.get("anio"),
            body.get("duracion_dias", 1),
            body.get("distrito_id"),
            body.get("latitud"),
            body.get("longitud"),
            body.get("fuente"),
            body.get("observaciones"),
            body.get("foto_principal"),
            body.get("fotos_adicionales"),
            id,
        ],
    )
    return ok(None, "Festival actualizado")


@festivales_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
@solo_admin
def eliminar(id):
    ejecutar_comando("UPDATE festivales SET activo = 0 WHERE id = ?", [id])
    return ok(None, "Festival eliminado")
