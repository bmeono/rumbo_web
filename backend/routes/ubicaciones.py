# ============================================================
#  backend/routes/ubicaciones.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_query, ejecutar_comando
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido, solo_admin

ubicaciones_bp = Blueprint("ubicaciones", __name__)


@ubicaciones_bp.route("/departamentos", methods=["GET"])
def departamentos():
    sql = """
        SELECT d.id, d.nombre, d.codigo,
        (SELECT COUNT(*) FROM provincias WHERE departamento_id = d.id) as cantidad_provincias,
        (SELECT COUNT(*) FROM distritos d2 
         JOIN provincias p ON d2.provincia_id = p.id 
         WHERE p.departamento_id = d.id) as cantidad_distritos
        FROM departamentos d ORDER BY d.nombre
    """
    return ok(ejecutar_query(sql))


@ubicaciones_bp.route("/departamentos/<int:dep_id>/provincias", methods=["GET"])
def provincias_por_departamento(dep_id):
    sql = """
        SELECT p.id, p.nombre, p.departamento_id,
        (SELECT COUNT(*) FROM distritos WHERE provincia_id = p.id) as cantidad_distritos
        FROM provincias p WHERE p.departamento_id=? ORDER BY p.nombre
    """
    return ok(ejecutar_query(sql, [dep_id]))


@ubicaciones_bp.route("/departamentos/<int:dep_id>/distritos", methods=["GET"])
def distritos_por_departamento(dep_id):
    return ok(
        ejecutar_query(
            """SELECT d.id, d.nombre FROM distritos d 
           JOIN provincias p ON d.provincia_id = p.id 
           WHERE p.departamento_id = ? ORDER BY d.nombre""",
            [dep_id],
        )
    )


@ubicaciones_bp.route("/provincias", methods=["GET"])
def provincias():
    depto_id = request.args.get("departamento_id")
    if depto_id:
        return ok(
            ejecutar_query(
                "SELECT id, nombre FROM provincias WHERE departamento_id=? ORDER BY nombre",
                [depto_id],
            )
        )
    return ok(ejecutar_query("SELECT id, nombre FROM provincias ORDER BY nombre"))


@ubicaciones_bp.route("/provincias/<int:prov_id>/distritos", methods=["GET"])
def distritos_por_provincia(prov_id):
    return ok(
        ejecutar_query(
            "SELECT id, nombre FROM distritos WHERE provincia_id=? ORDER BY nombre",
            [prov_id],
        )
    )


@ubicaciones_bp.route("/distritos", methods=["GET"])
def distritos():
    prov_id = request.args.get("provincia_id")
    if prov_id:
        return ok(
            ejecutar_query(
                "SELECT id, nombre FROM distritos WHERE provincia_id=? ORDER BY nombre",
                [prov_id],
            )
        )
    return ok(ejecutar_query("SELECT id, nombre FROM distritos ORDER BY nombre"))


@ubicaciones_bp.route("/departamentos/<int:id>", methods=["PUT"])
@login_requerido
@solo_admin
def actualizar_departamento(id):
    body = request.get_json()
    nombre = body.get("nombre")
    if not nombre:
        return error("El nombre es requerido", 400)
    try:
        ejecutar_comando("UPDATE departamentos SET nombre=? WHERE id=?", [nombre, id])
        return ok(None, "Actualizado")
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/departamentos", methods=["POST"])
@login_requerido
@solo_admin
def crear_departamento():
    body = request.get_json()
    nombre = body.get("nombre")
    codigo = body.get("codigo")
    if not nombre:
        return error("El nombre es requerido", 400)
    try:
        ejecutar_comando(
            "INSERT INTO departamentos (nombre, codigo) VALUES (?, ?)", [nombre, codigo]
        )
        return ok(None, "Creado", 201)
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/departamentos/<int:id>", methods=["DELETE"])
@login_requerido
@solo_admin
def eliminar_departamento(id):
    try:
        ejecutar_comando(
            "DELETE FROM distritos WHERE provincia_id IN (SELECT id FROM provincias WHERE departamento_id = ?)",
            [id],
        )
        ejecutar_comando("DELETE FROM provincias WHERE departamento_id = ?", [id])
        ejecutar_comando("DELETE FROM departamentos WHERE id = ?", [id])
        return ok(None, "Eliminado")
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/provincias/<int:id>", methods=["PUT"])
@login_requerido
@solo_admin
def actualizar_provincia(id):
    body = request.get_json()
    nombre = body.get("nombre")
    if not nombre:
        return error("El nombre es requerido", 400)
    try:
        ejecutar_comando("UPDATE provincias SET nombre=? WHERE id=?", [nombre, id])
        return ok(None, "Actualizado")
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/provincias", methods=["POST"])
@login_requerido
@solo_admin
def crear_provincia():
    body = request.get_json()
    nombre = body.get("nombre")
    departamento_id = body.get("departamento_id")
    if not nombre or not departamento_id:
        return error("Nombre y departamento requeridos", 400)
    try:
        ejecutar_comando(
            "INSERT INTO provincias (nombre, departamento_id) VALUES (?, ?)",
            [nombre, departamento_id],
        )
        return ok(None, "Creado", 201)
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/provincias/<int:id>", methods=["DELETE"])
@login_requerido
@solo_admin
def eliminar_provincia(id):
    try:
        ejecutar_comando("DELETE FROM distritos WHERE provincia_id = ?", [id])
        ejecutar_comando("DELETE FROM provincias WHERE id = ?", [id])
        return ok(None, "Eliminado")
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/distritos/<int:id>", methods=["PUT"])
@login_requerido
@solo_admin
def actualizar_distrito(id):
    body = request.get_json()
    nombre = body.get("nombre")
    if not nombre:
        return error("El nombre es requerido", 400)
    try:
        ejecutar_comando("UPDATE distritos SET nombre=? WHERE id=?", [nombre, id])
        return ok(None, "Actualizado")
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/distritos", methods=["POST"])
@login_requerido
@solo_admin
def crear_distrito():
    body = request.get_json()
    nombre = body.get("nombre")
    provincia_id = body.get("provincia_id")
    if not nombre or not provincia_id:
        return error("Nombre y provincia requeridos", 400)
    try:
        ejecutar_comando(
            "INSERT INTO distritos (nombre, provincia_id) VALUES (?, ?)",
            [nombre, provincia_id],
        )
        return ok(None, "Creado", 201)
    except Exception as e:
        return error(str(e), 500)


@ubicaciones_bp.route("/distritos/<int:id>", methods=["DELETE"])
@login_requerido
@solo_admin
def eliminar_distrito(id):
    try:
        ejecutar_comando("DELETE FROM distritos WHERE id = ?", [id])
        return ok(None, "Eliminado")
    except Exception as e:
        return error(str(e), 500)
