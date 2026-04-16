# ============================================================
#  backend/routes/lugares.py
# ============================================================
from flask import Blueprint, request
from database.connection import (
    ejecutar_query,
    insertar_y_obtener_id,
    ejecutar_comando,
    ejecutar_sp,
)
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido

lugares_bp = Blueprint("lugares", __name__)


@lugares_bp.route("/", methods=["GET"])
def listar():
    q = request.args.get("q", "")
    depto_id = request.args.get("departamento_id")
    categoria_id = request.args.get("categoria_id")
    limite = int(request.args.get("limite", 20))

    q = q if q else None
    depto_id = int(depto_id) if depto_id else None
    categoria_id = int(categoria_id) if categoria_id else None

    data = ejecutar_sp("sp_lugares_lista", [q, depto_id, categoria_id, limite]) or []

    for lugar in data:
        cats = ejecutar_query(
            "SELECT c.nombre, c.color, c.icono FROM categorias c JOIN lugar_categorias lc ON c.id = lc.categoria_id WHERE lc.lugar_id = ?",
            [lugar["id"]],
        )
        lugar["categorias"] = cats
        if cats:
            lugar["categoria_nombre"] = cats[0]["nombre"]
            lugar["categoria_color"] = cats[0]["color"]
            lugar["categoria_icono"] = cats[0]["icono"]

    return ok(data)


@lugares_bp.route("/<int:id>", methods=["GET"])
def obtener(id):
    result = ejecutar_sp("sp_lugares_obtener", [id])
    if not result:
        return error("Lugar no encontrado", 404)

    if isinstance(result[0], dict):
        lugar = result[0]
        cats = result[1] if len(result) > 1 and isinstance(result[1], list) else []
    else:
        lugar = result[0][0] if result[0] else None
        cats = result[1] if len(result) > 1 else []

    if not lugar:
        return error("Lugar no encontrado", 404)

    lugar["categorias"] = cats
    return ok(lugar)


@lugares_bp.route("/", methods=["POST"])
@login_requerido
def crear():
    body = request.get_json()
    nuevo_id = insertar_y_obtener_id(
        """INSERT INTO lugares (nombre, descripcion, direccion, latitud, longitud,
           imagen_portada, distrito_id, creado_por, horario, telefono, sitio_web, precio_aprox,
           imagen_adicional_1, imagen_adicional_2)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("direccion"),
            body.get("latitud"),
            body.get("longitud"),
            body.get("imagen_portada"),
            body.get("distrito_id"),
            request.usuario_id,
            body.get("horario"),
            body.get("telefono"),
            body.get("sitio_web"),
            body.get("precio_aprox"),
            body.get("imagen_adicional_1"),
            body.get("imagen_adicional_2"),
        ],
    )
    for cat_id in body.get("categorias", []):
        ejecutar_comando(
            "INSERT INTO lugar_categorias VALUES (?, ?)", [nuevo_id, cat_id]
        )
    return ok({"id": nuevo_id}, "Lugar creado", 201)


@lugares_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
def actualizar(id):
    body = request.get_json()
    ejecutar_comando(
        """UPDATE lugares SET nombre=?, descripcion=?, direccion=?,
           latitud=?, longitud=?, imagen_portada=?,
           distrito_id=?, horario=?, telefono=?, sitio_web=?, precio_aprox=?,
           imagen_adicional_1=?, imagen_adicional_2=?,
           actualizado_en=GETDATE()
           WHERE id=?""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("direccion"),
            body.get("latitud"),
            body.get("longitud"),
            body.get("imagen_portada"),
            body.get("distrito_id"),
            body.get("horario"),
            body.get("telefono"),
            body.get("sitio_web"),
            body.get("precio_aprox"),
            body.get("imagen_adicional_1"),
            body.get("imagen_adicional_2"),
            id,
        ],
    )
    ejecutar_comando("DELETE FROM lugar_categorias WHERE lugar_id = ?", [id])
    for cat_id in body.get("categorias", []):
        ejecutar_comando("INSERT INTO lugar_categorias VALUES (?, ?)", [id, cat_id])
    return ok(None, "Lugar actualizado")


@lugares_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
def eliminar(id):
    ejecutar_comando("UPDATE lugares SET activo = 0 WHERE id = ?", [id])
    return ok(None, "Lugar eliminado")


@lugares_bp.route("/<int:id>/resenas", methods=["GET"])
def resenas(id):
    sql = """
        SELECT rl.id, rl.calificacion, rl.comentario, rl.creado_en, u.nombre AS autor_nombre
        FROM resenas_lugar rl
        JOIN usuarios u ON rl.usuario_id = u.id
        WHERE rl.lugar_id = ? AND rl.activo = 1
        ORDER BY rl.creado_en DESC
    """
    return ok(ejecutar_query(sql, [id]))


@lugares_bp.route("/categorias", methods=["GET"])
def categorias():
    return ok(
        ejecutar_query("SELECT id, nombre, color FROM categorias WHERE activo = 1")
    )
