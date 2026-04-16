# ============================================================
#  backend/routes/talleres.py
# ============================================================
from flask import Blueprint, request
from database.connection import (
    ejecutar_query,
    insertar_y_obtener_id,
    ejecutar_comando,
    ejecutar_sp,
)
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido, solo_admin

talleres_bp = Blueprint("talleres", __name__)


@talleres_bp.route("/", methods=["GET"])
def listar():
    limite = int(request.args.get("limite", 20))
    q = request.args.get("q", "")
    rol = getattr(request, "rol", None)

    solo_validados = 1 if rol != "admin" else 0
    q = q if q else None

    data = ejecutar_sp("sp_talleres_lista", [q, limite, solo_validados])
    return ok(data)


@talleres_bp.route("/<int:id>", methods=["GET"])
def obtener(id):
    result = ejecutar_sp("sp_talleres_obtener", [id])
    if not result:
        return error("No encontrado", 404)

    if isinstance(result[0], dict):
        taller = result[0]
        cats = result[1] if len(result) > 1 and isinstance(result[1], list) else []
    else:
        taller = result[0][0] if result[0] else None
        cats = result[1] if len(result) > 1 else []

    if not taller:
        return error("No encontrado", 404)

    taller["categorias"] = cats
    return ok(taller)


@talleres_bp.route("/<int:id>/resenas", methods=["GET"])
def resenas(id):
    sql = """
        SELECT rt.id, rt.calificacion, rt.comentario, rt.creado_en, u.nombre AS autor_nombre
        FROM resenas_taller rt JOIN usuarios u ON rt.usuario_id = u.id
        WHERE rt.taller_id = ? AND rt.activo = 1 ORDER BY rt.creado_en DESC
    """
    return ok(ejecutar_query(sql, [id]))


@talleres_bp.route("/", methods=["POST"])
@login_requerido
def crear():
    body = request.get_json()

    rol = getattr(request, "rol", None)

    nuevo_id = insertar_y_obtener_id(
        """INSERT INTO talleres (nombre, descripcion, imagen_portada, imagen_adicional_1, imagen_adicional_2,
           precio, duracion_horas, capacidad_max, distrito_id, agencia_id, creado_por, instructor, tipo_taller,
           horario, contacto, direccion, lugar_nombre, latitud, longitud, activo, validado)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("imagen_portada"),
            body.get("imagen_adicional_1"),
            body.get("imagen_adicional_2"),
            body.get("precio"),
            body.get("duracion_horas"),
            body.get("capacidad_max"),
            body.get("distrito_id") or None,
            body.get("agencia_id"),
            request.usuario_id,
            body.get("instructor"),
            body.get("tipo_taller"),
            body.get("horario"),
            body.get("contacto"),
            body.get("direccion"),
            body.get("lugar_nombre"),
            float(body.get("latitud")) if body.get("latitud") else None,
            float(body.get("longitud")) if body.get("longitud") else None,
            1 if rol == "admin" else 0,
            1 if rol == "admin" else 0,
        ],
    )
    for cat_id in body.get("categorias", []):
        ejecutar_comando(
            "INSERT INTO taller_categorias VALUES (?, ?)", [nuevo_id, cat_id]
        )

    msg = (
        "Taller creado" if rol == "admin" else "Taller enviado, pendiente de validación"
    )
    return ok({"id": nuevo_id}, msg, 201)


@talleres_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
def actualizar(id):
    body = request.get_json()
    ejecutar_comando(
        """UPDATE talleres SET nombre=?, descripcion=?, imagen_portada=?, imagen_adicional_1=?, imagen_adicional_2=?,
           precio=?, duracion_horas=?, capacidad_max=?, distrito_id=?, instructor=?, tipo_taller=?, horario=?,
           contacto=?, direccion=?, lugar_nombre=?, latitud=?, longitud=?, actualizado_en=GETDATE() WHERE id=?""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("imagen_portada"),
            body.get("imagen_adicional_1"),
            body.get("imagen_adicional_2"),
            body.get("precio"),
            body.get("duracion_horas"),
            body.get("capacidad_max"),
            body.get("distrito_id") or None,
            body.get("instructor"),
            body.get("tipo_taller"),
            body.get("horario"),
            body.get("contacto"),
            body.get("direccion"),
            body.get("lugar_nombre"),
            float(body.get("latitud")) if body.get("latitud") else None,
            float(body.get("longitud")) if body.get("longitud") else None,
            id,
        ],
    )
    ejecutar_comando("DELETE FROM taller_categorias WHERE taller_id = ?", [id])
    for cat_id in body.get("categorias", []):
        ejecutar_comando("INSERT INTO taller_categorias VALUES (?, ?)", [id, cat_id])
    return ok(None, "Actualizado")


@talleres_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
@solo_admin
def eliminar(id):
    ejecutar_comando("UPDATE talleres SET activo = 0 WHERE id = ?", [id])
    return ok(None, "Eliminado")


# === RUTAS DE ADMIN ===
@talleres_bp.route("/pendientes", methods=["GET"])
@login_requerido
@solo_admin
def pendientes():
    sql = """
        SELECT t.*, u.nombre AS creado_por_nombre, u.email AS creado_por_email
        FROM talleres t
        JOIN usuarios u ON t.creado_por = u.id
        WHERE t.validado = 0
        ORDER BY t.creado_en DESC
    """
    return ok(ejecutar_query(sql))


@talleres_bp.route("/<int:id>/validar", methods=["POST"])
@login_requerido
@solo_admin
def validar(id):
    ejecutar_comando("UPDATE talleres SET activo = 1 WHERE id = ?", [id])
    return ok(None, "Taller validado")


@talleres_bp.route("/<int:id>/rechazar", methods=["POST"])
@login_requerido
@solo_admin
def rechazar(id):
    ejecutar_comando("UPDATE talleres SET activo = 0 WHERE id = ?", [id])
    return ok(None, "Taller rechazado")
