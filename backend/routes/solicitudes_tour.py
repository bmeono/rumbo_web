# ============================================================
#  backend/routes/solicitudes_tour.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_sp
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido, solo_agencia_o_admin

solicitudes_bp = Blueprint("solicitudes_tour", __name__)


# ============================================================================
# GUARDA - Crear nueva solicitud de tour
# Tabla: solicitudes_tour
# Stored Procedure: sp_solicitudes_crear
# ============================================================================
@solicitudes_bp.route("/", methods=["POST"])
def crear_solicitud():
    from database.connection import ejecutar_query, ejecutar_sp

    print("[solicitudes] POST /api/solicitudes-tour/ llamado")

    try:
        body = request.get_json()

        if body is None:
            print(
                "[solicitudes] ERROR: body es None - posible problema de Content-Type"
            )
            return error("Error en la solicitud: formato inválido", 400)

        print("[solicitudes] Body:", body)

        tour_id = body.get("tour_id")
        nombre_cliente = body.get("nombre_cliente")
        email_cliente = body.get("email_cliente")
        telefono = body.get("telefono")
        cantidad_personas = body.get("cantidad_personas")
        fecha_preferida = body.get("fecha_preferida")

        if not tour_id:
            return error("Falta el ID del tour", 400)
        if not nombre_cliente:
            return error("El nombre es obligatorio", 400)
        if not email_cliente:
            return error("El email es obligatorio", 400)
        if not telefono:
            return error("El teléfono es obligatorio", 400)
        if not cantidad_personas or cantidad_personas < 1:
            return error("La cantidad de personas es obligatoria", 400)
        if not fecha_preferida:
            return error("La fecha preferida es obligatoria", 400)

        usuario_id = getattr(request, "usuario_id", None)
        print("[solicitudes] usuario_id:", usuario_id)

        # Verificar que el tour no esté cerrado
        tour = ejecutar_sp("sp_tours_obtener", [tour_id])
        print("[solicitudes] Tour:", tour)

        if not tour:
            return error("Tour no encontrado", 404)
        if tour[0].get("cerrado") == 1:
            return error(
                "Este tour ya está cerrado y no acepta nuevas inscripciones", 400
            )

        # Verificar si el usuario ya tiene una solicitud
        if usuario_id:
            existente = ejecutar_query(
                "SELECT id FROM solicitudes_tour WHERE tour_id = ? AND usuario_id = ? AND estado IN ('pendiente', 'confirmado')",
                [tour_id, usuario_id],
            )
            if existente:
                return error("Ya tienes una solicitud activa para este tour", 400)

        # Verificar si el email ya tiene una solicitud
        if email_cliente:
            existente = ejecutar_query(
                "SELECT id FROM solicitudes_tour WHERE tour_id = ? AND email_cliente = ? AND estado IN ('pendiente', 'confirmado')",
                [tour_id, email_cliente],
            )
            if existente:
                return error(
                    "Este email ya tiene una solicitud activa para este tour", 400
                )

        print("[solicitudes] Llamando sp_solicitudes_crear...")
        result = ejecutar_sp(
            "sp_solicitudes_crear",
            [
                tour_id,
                usuario_id,
                body.get("nombre_cliente"),
                email_cliente,
                body.get("telefono"),
                body.get("cantidad_personas", 1),
                body.get("fecha_preferida"),
                body.get("mensaje"),
            ],
        )
        print("[solicitudes] Result:", result)

        nuevo_id = result[0]["id"] if result else None
        return ok({"id": nuevo_id}, "Solicitud enviada", 201)

    except Exception as e:
        print(f"[solicitudes] ERROR: {str(e)}")
        import traceback

        traceback.print_exc()
        return error(f"Error al crear solicitud: {str(e)}", 500)


# ============================================================================
# CONSULTA - Listar solicitudes de un tour específico
# Tabla: solicitudes_tour (JOIN con tours_agencia)
# Stored Procedure: sp_solicitudes_por_tour
# ============================================================================
@solicitudes_bp.route("/tour/<int:tour_id>", methods=["GET"])
@login_requerido
def listar_por_tour(tour_id):
    rol = request.rol

    if rol in [1, "1", "admin"]:
        result = ejecutar_sp("sp_solicitudes_por_tour", [tour_id])
    else:
        from database.connection import ejecutar_sp

        tour = ejecutar_sp("sp_tours_obtener", [tour_id])
        if tour and tour[0].get("agencia_id") != request.usuario_id:
            return error("No tienes acceso a estas solicitudes", 403)
        result = ejecutar_sp("sp_solicitudes_por_tour", [tour_id])

    return ok(result)


# ============================================================================
# CONSULTA - Listar mis solicitudes (para usuario o agencia)
# Tabla: solicitudes_tour (JOIN con tours_agencia)
# Stored Procedure: sp_solicitudes_por_agencia o sp_solicitudes_por_usuario
# ============================================================================
@solicitudes_bp.route("/mis-solicitudes", methods=["GET"])
@login_requerido
def mis_solicitudes():
    usuario_id = request.usuario_id
    rol = request.rol

    print(f"[mis-solicitudes] usuario_id={usuario_id}, rol={rol}")

    if rol in [3, "3", "agencia"]:
        print(
            f"[mis-solicitudes] Llamando sp_solicitudes_por_agencia con id={usuario_id}"
        )
        result = ejecutar_sp("sp_solicitudes_por_agencia", [usuario_id])
        print(f"[mis-solicitudes] Result: {result}")
    elif rol in [2, "2", "usuario"]:
        from database.connection import ejecutar_query

        print(f"[mis-solicitudes] Buscando solicitudes para usuario_id={usuario_id}")

        usuario = ejecutar_query(
            "SELECT email FROM usuarios WHERE id = ?",
            [usuario_id],
            fetchall=False,
        )
        usuario_email = usuario["email"] if usuario else None
        print(f"[mis-solicitudes] Usuario email: {usuario_email}")

        result = ejecutar_query(
            """
            SELECT s.*, t.titulo AS tour_titulo, t.foto_principal, t.precio_unitario
            FROM solicitudes_tour s
            JOIN tours_agencia t ON s.tour_id = t.id
            WHERE s.usuario_id = ? OR s.email_cliente = ?
            ORDER BY s.creado_en DESC
        """,
            [usuario_id, usuario_email],
        )
        print(
            f"[mis-solicitudes] Solicitudes encontradas: {len(result) if result else 0}"
        )
    else:
        return error("Acceso denegado", 403)

    return ok(result)


# ============================================================================
# ACTUALIZA - Actualizar estado de una solicitud (pendiente/confirmado/cancelado)
# Tabla: solicitudes_tour (campo: estado, notas_agencia)
# Stored Procedure: sp_solicitudes_actualizar_estado
# ============================================================================
@solicitudes_bp.route("/<int:id>/estado", methods=["PUT"])
@login_requerido
@solo_agencia_o_admin
def actualizar_estado(id):
    body = request.get_json()
    rol = request.rol

    from database.connection import ejecutar_query

    if rol not in [1, "1", "admin"]:
        usuario_id = request.usuario_id
        solicitud = ejecutar_query(
            """
            SELECT s.*, t.agencia_id 
            FROM solicitudes_tour s
            JOIN tours_agencia t ON s.tour_id = t.id
            WHERE s.id = ?
        """,
            [id],
        )

        if not solicitud or solicitud[0]["agencia_id"] != usuario_id:
            return error("No tienes permisos para actualizar esta solicitud", 403)

    ejecutar_sp(
        "sp_solicitudes_actualizar_estado",
        [
            id,
            body.get("estado"),
            body.get("notas_agencia"),
        ],
    )

    return ok(None, "Estado actualizado")
