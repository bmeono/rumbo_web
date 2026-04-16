from flask import Blueprint, request
from database.connection import ejecutar_query, ejecutar_comando
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido, solo_admin

usuarios_bp = Blueprint("usuarios", __name__)


@usuarios_bp.route("/", methods=["GET"])
def listar():
    limite = int(request.args.get("limite", 50))
    sql = f"""
        SELECT u.id, u.nombre, u.email, u.rol_id, r.nombre as rol
        FROM usuarios u
        JOIN roles r ON u.rol_id = r.id
        WHERE u.activo = 1
        ORDER BY u.id
    """
    return ok(ejecutar_query(sql))


@usuarios_bp.route("/<int:id>", methods=["GET"])
def obtener(id):
    usuario = ejecutar_query(
        "SELECT id, nombre, email FROM usuarios WHERE id = ? AND activo = 1",
        [id],
        fetchall=False,
    )
    if not usuario:
        return error("Usuario no encontrado", 404)
    return ok(usuario)


@usuarios_bp.route("/perfil", methods=["GET"])
@login_requerido
def perfil():
    usuario = ejecutar_query(
        "SELECT id, nombre, email FROM usuarios WHERE id = ?",
        [request.usuario_id],
        fetchall=False,
    )
    return ok(usuario)


@usuarios_bp.route("/perfil", methods=["PUT"])
@login_requerido
def actualizar_perfil():
    body = request.get_json()
    ejecutar_comando(
        """UPDATE usuarios SET nombre = ?, bio = ?, pais = ?, foto_perfil = ?,
           departamento_id = ?, provincia_id = ?, distrito_id = ?
           WHERE id = ?""",
        [
            body.get("nombre"),
            body.get("bio"),
            body.get("pais"),
            body.get("foto_perfil"),
            body.get("departamento_id"),
            body.get("provincia_id"),
            body.get("distrito_id"),
            request.usuario_id,
        ],
    )
    return ok(None, "Perfil actualizado")


@usuarios_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
@solo_admin
def actualizar_rol(id):
    body = request.get_json()
    rol_id = body.get("rol_id")
    if rol_id:
        ejecutar_comando("UPDATE usuarios SET rol_id = ? WHERE id = ?", [rol_id, id])
    return ok(None, "Rol actualizado")
