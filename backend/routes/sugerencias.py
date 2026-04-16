# ============================================================
#  backend/routes/sugerencias.py
#  Usa la tabla lugares con estado 'pendiente'/'aprobado'
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_query, insertar_y_obtener_id, ejecutar_comando
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido

sugerencias_bp = Blueprint("sugerencias", __name__)


@sugerencias_bp.route("/lugar", methods=["OPTIONS"])
def opciones_lugar():
    return "", 200


@sugerencias_bp.route("/lugar/<int:id>", methods=["OPTIONS"])
def opciones_lugar_id():
    return "", 200


@sugerencias_bp.route("/lugar/pendientes", methods=["OPTIONS"])
def opciones_pendientes():
    return "", 200


@sugerencias_bp.route("/lugar/<int:id>/aprobar", methods=["OPTIONS"])
def opciones_aprobar(id):
    return "", 200


@sugerencias_bp.route("/lugar/<int:id>/rechazar", methods=["OPTIONS"])
def opciones_rechazar(id):
    return "", 200


@sugerencias_bp.route("/lugar", methods=["POST"])
@login_requerido
def crear_sugerencia():
    body = request.get_json()
    nuevo_id = insertar_y_obtener_id(
        """INSERT INTO lugares (nombre, descripcion, direccion, latitud, longitud, 
           distrito_id, estado, usuario_sugerencia_id, categoria_id, imagen_portada,
           imagen_adicional_1, imagen_adicional_2, departamento_id, provincia_id, activo, creado_por)
           VALUES (?, ?, ?, ?, ?, ?, 'pendiente', ?, ?, ?, ?, ?, ?, ?, 0, ?)""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("direccion"),
            body.get("latitud"),
            body.get("longitud"),
            body.get("distrito"),
            request.usuario_id,
            body.get("categoria_id"),
            body.get("imagen_1"),
            body.get("imagen_2"),
            body.get("imagen_3"),
            body.get("departamento_id"),
            body.get("provincia_id"),
            request.usuario_id,
        ],
    )
    return ok({"id": nuevo_id}, "Sugerencia enviada para revisión", 201)


@sugerencias_bp.route("/lugar", methods=["GET"])
@login_requerido
def mis_sugerencias():
    sql = """
        SELECT id, nombre, descripcion, direccion, latitud, longitud, estado, creado_en,
               imagen_portada, imagen_adicional_1, imagen_adicional_2, categoria_id,
               distrito_id, departamento_id, provincia_id
        FROM lugares 
        WHERE usuario_sugerencia_id = ?
        ORDER BY creado_en DESC
    """
    return ok(ejecutar_query(sql, [request.usuario_id]))


@sugerencias_bp.route("/lugar/pendientes", methods=["GET"])
@login_requerido
def sugerencias_pendientes():
    sql = """
        SELECT l.id, l.nombre, l.descripcion, l.direccion, l.latitud, l.longitud,
               l.estado, l.creado_en, l.imagen_portada, l.imagen_adicional_1, 
               l.imagen_adicional_2, l.categoria_id, l.distrito_id,
               u.nombre AS usuario_nombre, u.email AS usuario_email,
               d.nombre AS departamento_nombre, p.nombre AS provincia_nombre, di.nombre AS distrito_nombre,
               c.nombre AS categoria_nombre, c.color AS categoria_color
        FROM lugares l
        JOIN usuarios u ON l.usuario_sugerencia_id = u.id
        LEFT JOIN departamentos d ON l.departamento_id = d.id
        LEFT JOIN provincias p ON l.provincia_id = p.id
        LEFT JOIN distritos di ON l.distrito_id = di.id
        LEFT JOIN categorias c ON l.categoria_id = c.id
        WHERE l.estado = 'pendiente'
        ORDER BY l.creado_en DESC
    """
    return ok(ejecutar_query(sql))


@sugerencias_bp.route("/lugar/<int:id>", methods=["PUT"])
@login_requerido
def editar_sugerencia(id):
    body = request.get_json()
    lugar = ejecutar_query(
        "SELECT * FROM lugares WHERE id = ? AND estado = 'pendiente'",
        [id],
        fetchall=False,
    )
    if not lugar:
        return error("Lugar no encontrado o ya aprobado", 404)

    ejecutar_comando(
        """UPDATE lugares SET 
           nombre = ?, descripcion = ?, direccion = ?, latitud = ?, longitud = ?, 
           categoria_id = ?, departamento_id = ?, provincia_id = ?, distrito_id = ?,
           imagen_portada = ?, imagen_adicional_1 = ?, imagen_adicional_2 = ?
           WHERE id = ?""",
        [
            body.get("nombre"),
            body.get("descripcion"),
            body.get("direccion"),
            body.get("latitud"),
            body.get("longitud"),
            body.get("categoria_id"),
            body.get("departamento_id"),
            body.get("provincia_id"),
            body.get("distrito"),
            body.get("imagen_1"),
            body.get("imagen_2"),
            body.get("imagen_3"),
            id,
        ],
    )
    return ok(None, "Sugerencia actualizada")


@sugerencias_bp.route("/lugar/<int:id>/aprobar", methods=["POST"])
@login_requerido
def aprobar_sugerencia(id):
    lugar = ejecutar_query(
        "SELECT * FROM lugares WHERE id = ? AND estado = 'pendiente'",
        [id],
        fetchall=False,
    )
    if not lugar:
        return error("Sugerencia no encontrada o ya procesada", 404)

    ejecutar_comando(
        "UPDATE lugares SET estado = 'aprobado', activo = 1 WHERE id = ?", [id]
    )

    return ok({"lugar_id": id}, "Sugerencia aprobada")


@sugerencias_bp.route("/lugar/<int:id>/rechazar", methods=["POST"])
@login_requerido
def rechazar_sugerencia(id):
    lugar = ejecutar_query("SELECT * FROM lugares WHERE id = ?", [id], fetchall=False)
    if not lugar:
        return error("Sugerencia no encontrada", 404)

    if lugar.get("estado") != "pendiente":
        return error("Esta sugerencia ya fue procesada", 400)

    ejecutar_comando("UPDATE lugares SET estado = 'rechazado' WHERE id = ?", [id])
    return ok(None, "Sugerencia rechazada")
