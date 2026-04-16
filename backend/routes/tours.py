# ============================================================
#  backend/routes/tours.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_sp, ejecutar_query, ejecutar_comando
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido, solo_agencia_o_admin

tours_bp = Blueprint("tours", __name__)


@tours_bp.route("/", methods=["GET"])
def listar():
    agencia_id = request.args.get("agencia_id")
    validado = request.args.get("validado")
    limite = int(request.args.get("limite", 50))

    params = [limite]
    sql_base = """
        DECLARE @limite INT = ?
    """

    if agencia_id:
        result = ejecutar_sp("sp_tours_listar", [int(agencia_id), None, limite])
        return ok(result)
    elif validado is not None:
        result = ejecutar_sp("sp_tours_listar", [None, int(validado), limite])
        return ok(result)
    else:
        result = ejecutar_sp("sp_tours_listar", [None, 1, limite])
        return ok(result)


@tours_bp.route("/<int:id>", methods=["GET"])
def obtener(id):
    result = ejecutar_sp("sp_tours_obtener", [id])
    if not result:
        return error("Tour no encontrado", 404)
    return ok(result[0] if result else None)


# ============================================================================
# GUARDA - Crear nuevo tour en la base de datos
# Tabla: tours_agencia
# Stored Procedure: sp_tours_crear
# ============================================================================
@tours_bp.route("/", methods=["POST"])
@login_requerido
@solo_agencia_o_admin
def crear():
    body = request.get_json()
    usuario_id = request.usuario_id

    print(f"[tours/crear] START - usuario_id={usuario_id}")
    print(f"[tours/crear] body keys={body.keys() if body else None}")
    print(f"[tours/crear] body={body}")

    try:
        # GUARDA: Ejecuta el stored procedure para crear el tour en la tabla tours_agencia
        result = ejecutar_sp(
            "sp_tours_crear",
            [
                usuario_id,
                body.get("titulo"),
                body.get("descripcion"),
                body.get("descripcion_corta"),
                body.get("lugares_incluidos"),
                body.get("duracion_dias", 1),
                body.get("duracion_horas"),
                body.get("personas_minimas", 1),
                body.get("personas_maximas", 15),
                body.get("tipo_vehiculo"),
                body.get("modalidad", "libre"),
                body.get("minimo_participantes", 0),
                body.get("precio_unitario"),
                body.get("precio_grupo"),
                body.get("moneda", "PEN"),
                body.get("servicios_incluidos"),
                body.get("servicios_no_incluidos"),
                body.get("foto_principal"),
                body.get("foto_adicional_1"),
                body.get("foto_adicional_2"),
                body.get("punto_encuentro"),
                body.get("latitud"),
                body.get("longitud"),
                body.get("hora_salida"),
                body.get("frecuencia"),
                body.get("observaciones"),
                body.get("terminos_condiciones"),
            ],
        )

        print(f"[tours/crear] result={result}")

        nuevo_id = result[0]["id"] if result else None
        return ok({"id": nuevo_id}, "Tour creado", 201)
    except Exception as e:
        print(f"[tours/crear] ERROR: {e}")
        import traceback

        traceback.print_exc()
        return error(f"Error al crear tour: {str(e)}", 500)


# ============================================================================
# ACTUALIZA - Actualizar un tour existente
# Tabla: tours_agencia
# Stored Procedure: sp_tours_actualizar
# ============================================================================
@tours_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
@solo_agencia_o_admin
def actualizar(id):
    body = request.get_json()

    existing = ejecutar_sp("sp_tours_obtener", [id])
    if not existing:
        return error("Tour no encontrado", 404)

    tour = existing[0]
    rol = request.rol
    if tour.get("agencia_id") != request.usuario_id and rol not in [1, "1", "admin"]:
        return error("No tienes permisos para editar este tour", 403)

    ejecutar_sp(
        "sp_tours_actualizar",
        [
            id,
            body.get("titulo"),
            body.get("descripcion"),
            body.get("descripcion_corta"),
            body.get("lugares_incluidos"),
            body.get("duracion_dias", 1),
            body.get("duracion_horas"),
            body.get("personas_minimas", 1),
            body.get("personas_maximas", 15),
            body.get("tipo_vehiculo"),
            body.get("modalidad", "libre"),
            body.get("minimo_participantes", 0),
            body.get("precio_unitario"),
            body.get("precio_grupo"),
            body.get("moneda", "PEN"),
            body.get("servicios_incluidos"),
            body.get("servicios_no_incluidos"),
            body.get("foto_principal"),
            body.get("foto_adicional_1"),
            body.get("foto_adicional_2"),
            body.get("punto_encuentro"),
            body.get("latitud"),
            body.get("longitud"),
            body.get("hora_salida"),
            body.get("frecuencia"),
            body.get("observaciones"),
            body.get("terminos_condiciones"),
        ],
    )

    return ok(None, "Tour actualizado")


# ============================================================================
# ACTUALIZA - Desactivar (cerrar) un tour para que no aparezca en la lista pública
# Tabla: tours_agencia (campo: cerrado = 1)
# Stored Procedure: sp_tours_cerrar
# ============================================================================
@tours_bp.route("/<int:id>/cerrar", methods=["POST"])
@login_requerido
@solo_agencia_o_admin
def cerrar_tour(id):
    existing = ejecutar_sp("sp_tours_obtener", [id])
    if not existing:
        return error("Tour no encontrado", 404)

    tour = existing[0]
    rol = request.rol
    if tour.get("agencia_id") != request.usuario_id and rol not in [1, "1", "admin"]:
        return error("No tienes permisos para cerrar este tour", 403)

    ejecutar_sp("sp_tours_cerrar", [id])
    return ok(None, "Tour cerrado")


# ============================================================================
# ACTUALIZA - Reactivar (abrir) un tour para que aparezca en la lista pública
# Tabla: tours_agencia (campo: cerrado = 0)
# Stored Procedure: sp_tours_reabrir
# ============================================================================
@tours_bp.route("/<int:id>/reabrir", methods=["POST"])
@login_requerido
@solo_agencia_o_admin
def reabrir_tour(id):
    existing = ejecutar_sp("sp_tours_obtener", [id])
    if not existing:
        return error("Tour no encontrado", 404)

    tour = existing[0]
    rol = request.rol
    if tour.get("agencia_id") != request.usuario_id and rol not in [1, "1", "admin"]:
        return error("No tienes permisos para reabrir este tour", 403)

    ejecutar_sp("sp_tours_reabrir", [id])
    return ok(None, "Tour reopened")


# ============================================================================
# ELIMINA - Eliminación lógica (soft delete) de un tour
# Tabla: tours_agencia (campo: activo = 0)
# Stored Procedure: sp_tours_eliminar
# ============================================================================
@tours_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
@solo_agencia_o_admin
def eliminar(id):
    existing = ejecutar_sp("sp_tours_obtener", [id])
    if not existing:
        return error("Tour no encontrado", 404)

    tour = existing[0]
    rol = request.rol
    if tour.get("agencia_id") != request.usuario_id and rol not in [1, "1", "admin"]:
        return error("No tienes permisos para eliminar este tour", 403)

    ejecutar_sp("sp_tours_eliminar", [id])
    return ok(None, "Tour eliminado")


@tours_bp.route("/mis-tours", methods=["GET"])
@login_requerido
def mis_tours():
    usuario_id = request.usuario_id
    rol = request.rol

    if rol in [3, "3", "agencia"]:
        result = ejecutar_sp("sp_tours_listar", [usuario_id, None, 100])
    else:
        return error("Solo las agencias pueden ver sus tours", 403)

    return ok(result)


@tours_bp.route("/buscar", methods=["GET"])
def buscar():
    q = request.args.get("q", "")
    limite = int(request.args.get("limite", 20))

    result = ejecutar_sp("sp_tours_buscar", [q, limite])
    return ok(result)
