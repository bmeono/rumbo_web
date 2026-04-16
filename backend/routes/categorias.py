
# ============================================================
#  backend/routes/categorias.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_query, insertar_y_obtener_id, ejecutar_comando
from utils.response_helper import ok
from middlewares.auth_middleware import login_requerido, solo_admin

categorias_bp = Blueprint("categorias", __name__)

@categorias_bp.route("/", methods=["GET"])
def listar():
    return ok(ejecutar_query("SELECT id, nombre, icono, color FROM categorias WHERE activo = 1"))

@categorias_bp.route("/", methods=["POST"])
@login_requerido
@solo_admin
def crear():
    body     = request.get_json()
    nuevo_id = insertar_y_obtener_id(
        "INSERT INTO categorias (nombre, icono, color) VALUES (?, ?, ?)",
        [body.get("nombre"), body.get("icono"), body.get("color")]
    )
    return ok({"id": nuevo_id}, "Categoría creada", 201)

@categorias_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
@solo_admin
def actualizar(id):
    body = request.get_json()
    ejecutar_comando(
        "UPDATE categorias SET nombre=?, icono=?, color=? WHERE id=?",
        [body.get("nombre"), body.get("icono"), body.get("color"), id]
    )
    return ok(None, "Actualizada")

@categorias_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
@solo_admin
def eliminar(id):
    ejecutar_comando("UPDATE categorias SET activo = 0 WHERE id = ?", [id])
    return ok(None, "Eliminada")
