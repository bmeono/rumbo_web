# ============================================================
#  backend/routes/itinerarios.py
# ============================================================
"""
Rutas API para itinerarios (viajes planning).

ENDPOINTS:
- GET /api/itinerarios/ - Listar todos (público)
- GET /api/itinerarios/mis-itinerarios - Listar del usuario (requiere @login_requerido)
- GET /api/itinerarios/<id> - Ver detalle (público)
- POST /api/itinerarios/ - Crear nuevo (requiere @login_requerido)
- PUT /api/itinerarios/<id> - Editar (requiere @login_requerido)
- DELETE /api/itinerarios/<id> - Eliminar (requiere @login_requerido)

El decorador @login_requerido verifica el token JWT del header Authorization.
Si el token es válido,(request.usuario_id) contiene el ID del usuario.
"""

from flask import Blueprint, request
from database.connection import ejecutar_query, insertar_y_obtener_id, ejecutar_comando
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido  # ← Importante!

itinerarios_bp = Blueprint("itinerarios", __name__)


# ====================================================================
# GET /api/itinerarios/ - Listar itinerarios (público)
# ====================================================================
@itinerarios_bp.route("/", methods=["GET"])
def listar():
    """
    NO requiere login - cualquiera puede ver itinerarios públicos.
    """
    publicado = request.args.get("publico")
    limite = int(request.args.get("limite", 100))
    where = ["i.activo = 1"]
    params = []
    if publicado:
        where.append("i.publico = 1")
    where_sql = "WHERE " + " AND ".join(where)
    sql = f"""
        SELECT TOP {limite} i.id, i.titulo, i.descripcion, i.imagen_portada, i.fecha_inicio, i.fecha_fin,
            i.duracion_dias, i.precio, i.publico, i.activo, i.creado_en,
            i.usuario_id, u.nombre AS autor_nombre, u.foto_perfil AS autor_foto,
            (SELECT COUNT(*) FROM paradas WHERE itinerario_id = i.id) AS total_paradas,
            (SELECT COUNT(*) FROM favoritos_itinerario WHERE itinerario_id = i.id) AS total_likes,
            (SELECT STRING_AGG(
                CASE WHEN p.lugar_id IS NOT NULL THEN l.imagen_portada 
                     ELSE t.imagen_portada END, '|'
            ) FROM paradas p
            LEFT JOIN lugares l ON p.lugar_id = l.id
            LEFT JOIN talleres t ON p.taller_id = t.id
            WHERE p.itinerario_id = i.id AND p.orden <= 3
            ) AS imagenes_parada
        FROM itinerarios i 
        LEFT JOIN usuarios u ON i.usuario_id = u.id 
        {where_sql} 
        ORDER BY i.creado_en DESC
    """
    return ok(ejecutar_query(sql, params))


# ====================================================================
# GET /api/itinerarios/mis-itinerarios - Mis itinerarios (requiere login)
# ====================================================================
@itinerarios_bp.route("/mis-itinerarios", methods=["GET"])
@login_requerido  # <-- PROTEGE ESTA RUTA: Necesita token válido
def mis_itinerarios():
    """
    Requiere @login_requerido - solo usuarios logueados pueden ver sus propios itinerarios.
    request.usuario_id contiene el ID del usuario desde el token JWT.
    """
    sql = """
        SELECT i.id, i.titulo, i.descripcion, i.imagen_portada, i.fecha_inicio, i.fecha_fin,
            i.duracion_dias, i.precio, i.publico, i.activo, i.creado_en,
            i.usuario_id, u.nombre AS autor_nombre, u.foto_perfil AS autor_foto,
            (SELECT COUNT(*) FROM paradas WHERE itinerario_id = i.id) AS total_paradas,
            (SELECT COUNT(*) FROM favoritos_itinerario WHERE itinerario_id = i.id) AS total_likes,
            (SELECT STRING_AGG(
                CASE WHEN p.lugar_id IS NOT NULL THEN l.imagen_portada 
                     ELSE t.imagen_portada END, '|'
            ) FROM paradas p
            LEFT JOIN lugares l ON p.lugar_id = l.id
            LEFT JOIN talleres t ON p.taller_id = t.id
            WHERE p.itinerario_id = i.id AND p.orden <= 3
            ) AS imagenes_parada
        FROM itinerarios i 
        LEFT JOIN usuarios u ON i.usuario_id = u.id 
        WHERE i.usuario_id = ? AND i.activo = 1
        ORDER BY i.creado_en DESC
    """
    # request.usuario_id viene del token JWT verificado por @login_requerido
    return ok(ejecutar_query(sql, [request.usuario_id]))


# ====================================================================
# POST /api/itinerarios/ - Crear itinerario (requiere login)
# ====================================================================
@itinerarios_bp.route("/", methods=["POST"])
@login_requerido  # <-- PROTEGE ESTA RUTA
def crear():
    """
    Crea un nuevo itinerario.
    Requiere token válido - usa request.usuario_id para saber quién crea.
    """
    body = request.get_json()

    # request.usuario_id viene del token JWT verificado por @login_requerido
    # Este es el ID del usuario que hizo login
    nuevo_id = insertar_y_obtener_id(
        """INSERT INTO itinerarios (titulo, descripcion, imagen_portada, usuario_id,
           publico, fecha_inicio, fecha_fin, duracion_dias, precio)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        [
            body.get("titulo"),
            body.get("descripcion"),
            body.get("imagen_portada"),
            request.usuario_id,  # ← ID del usuario desde el token
            body.get("publico", True),
            body.get("fecha_inicio"),
            body.get("fecha_fin"),
            body.get("duracion_dias"),
            body.get("precio"),
        ],
    )

    # ================================================================
    # GUARDAR LAS PARADAS (lugares/talleres del itinerario)
    # ================================================================
    paradas = body.get("paradas", [])
    for p in paradas:
        ejecutar_comando(
            "INSERT INTO paradas (itinerario_id, lugar_id, taller_id, dia, orden, notas) VALUES (?,?,?,?,?,?)",
            [
                nuevo_id,
                p.get("lugar_id"),  # Puede ser None si es taller
                p.get("taller_id"),  # Puede ser None si es lugar
                p.get("dia", 1),
                p.get("orden", 1),
                p.get("notas", ""),
            ],
        )

    # Actualizar imagen_portada con la primera imagen de las paradas
    primera_img = ejecutar_query(
        """
        SELECT TOP 1 
            CASE WHEN p.lugar_id IS NOT NULL THEN l.imagen_portada 
                 ELSE t.imagen_portada END AS imagen
        FROM paradas p
        LEFT JOIN lugares l ON p.lugar_id = l.id
        LEFT JOIN talleres t ON p.taller_id = t.id
        WHERE p.itinerario_id = ? AND p.orden = 1
    """,
        [nuevo_id],
        fetchall=False,
    )

    if primera_img and primera_img.get("imagen"):
        ejecutar_comando(
            "UPDATE itinerarios SET imagen_portada = ? WHERE id = ?",
            [primera_img["imagen"], nuevo_id],
        )

    return ok({"id": nuevo_id}, "Itinerario creado", 201)


# ====================================================================
# GET /api/itinerarios/<id> - Ver detalle de un itinerario
# ====================================================================
@itinerarios_bp.route("/<int:id>", methods=["GET"])
def obtener(id):
    """
    Obtiene el detalle de un itinerario específico.
    NO requiere login - cualquiera puede ver itinerarios.
    """
    try:
        it = ejecutar_query(
            "SELECT * FROM itinerarios WHERE id = ? AND activo = 1",
            [id],
            fetchall=False,
        )
        if not it:
            return error("Itinerario no encontrado", 404)

        # Agregar información del autor
        autor = ejecutar_query(
            "SELECT nombre, foto_perfil FROM usuarios WHERE id = ?",
            [it["usuario_id"]],
            fetchall=False,
        )
        if autor:
            it["autor_nombre"] = autor.get("nombre")
            it["autor_foto"] = autor.get("foto_perfil")

        # Obtener imágenes de las primeras paradas
        imagenes = ejecutar_query(
            """SELECT TOP 3 
                CASE WHEN p.lugar_id IS NOT NULL THEN l.imagen_portada 
                     ELSE t.imagen_portada END AS imagen
               FROM paradas p
               LEFT JOIN lugares l ON p.lugar_id = l.id
               LEFT JOIN talleres t ON p.taller_id = t.id
               WHERE p.itinerario_id = ? AND p.orden <= 3
               ORDER BY p.dia, p.orden""",
            [id],
        )
        if imagenes:
            it["imagenes_parada"] = "|".join(
                [img["imagen"] for img in imagenes if img.get("imagen")]
            )

        # Obtener las paradas del itinerario
        paradas = ejecutar_query(
            """SELECT p.id, p.dia, p.orden, p.hora_llegada, p.hora_salida, p.notas,
                      p.lugar_id, p.taller_id,
                      l.nombre AS lugar_nombre, l.imagen_portada, l.descripcion AS lugar_descripcion,
                      l.direccion AS lugar_direccion, l.latitud AS lugar_latitud, l.longitud AS lugar_longitud,
                      t.nombre AS taller_nombre, t.imagen_portada AS taller_imagen,
                      t.descripcion AS taller_descripcion, t.instructor, t.horario, t.precio AS taller_precio,
                      t.direccion AS taller_direccion, t.contacto AS taller_contacto
               FROM paradas p 
               LEFT JOIN lugares l ON p.lugar_id = l.id
               LEFT JOIN talleres t ON p.taller_id = t.id
               WHERE p.itinerario_id = ? ORDER BY p.dia, p.orden""",
            [id],
        )
        it["paradas"] = paradas

        # Contar likes
        likes = ejecutar_query(
            "SELECT COUNT(*) as total FROM favoritos_itinerario WHERE itinerario_id = ?",
            [id],
            fetchall=False,
        )
        it["total_likes"] = likes["total"] if likes else 0

        return ok(it)
    except Exception as e:
        print(f"Error getting itinerario {id}: {e}")
        return error(f"Error al obtener itinerario: {str(e)}", 500)


@itinerarios_bp.route("/<int:id>", methods=["PUT"])
@login_requerido
def actualizar(id):
    body = request.get_json()
    fecha_inicio = body.get("fecha_inicio") or None
    fecha_fin = body.get("fecha_fin") or None
    ejecutar_comando(
        """UPDATE itinerarios SET titulo=?, descripcion=?, imagen_portada=?, publico=?,
           fecha_inicio=?, fecha_fin=?, duracion_dias=?, actualizado_en=GETDATE() WHERE id=?""",
        [
            body.get("titulo"),
            body.get("descripcion"),
            body.get("imagen_portada"),
            body.get("publico"),
            fecha_inicio,
            fecha_fin,
            body.get("duracion_dias"),
            id,
        ],
    )
    ejecutar_comando("DELETE FROM paradas WHERE itinerario_id = ?", [id])
    for p in body.get("paradas", []):
        ejecutar_comando(
            "INSERT INTO paradas (itinerario_id, lugar_id, taller_id, dia, orden, notas) VALUES (?,?,?,?,?,?)",
            [
                id,
                p.get("lugar_id"),
                p.get("taller_id"),
                p.get("dia", 1),
                p.get("orden", 1),
                p.get("notas"),
            ],
        )

    primera_img = ejecutar_query(
        """
        SELECT TOP 1 
            CASE WHEN p.lugar_id IS NOT NULL THEN l.imagen_portada 
                 ELSE t.imagen_portada END AS imagen
        FROM paradas p
        LEFT JOIN lugares l ON p.lugar_id = l.id
        LEFT JOIN talleres t ON p.taller_id = t.id
        WHERE p.itinerario_id = ? AND p.orden = 1
    """,
        [id],
        fetchall=False,
    )

    if primera_img and primera_img.get("imagen"):
        ejecutar_comando(
            "UPDATE itinerarios SET imagen_portada = ? WHERE id = ?",
            [primera_img["imagen"], id],
        )

    return ok(None, "Actualizado")


@itinerarios_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
def eliminar(id):
    ejecutar_comando("UPDATE itinerarios SET activo = 0 WHERE id = ?", [id])
    return ok(None, "Eliminado")


@itinerarios_bp.route("/actualizar-imagenes", methods=["POST"])
def actualizar_imagenes():
    itinerarios = ejecutar_query("SELECT id FROM itinerarios WHERE activo = 1")
    actualizados = 0
    for it in itinerarios:
        it_id = it["id"]
        primera_img = ejecutar_query(
            """
            SELECT TOP 1 
                CASE WHEN p.lugar_id IS NOT NULL THEN l.imagen_portada 
                     ELSE t.imagen_portada END AS imagen
            FROM paradas p
            LEFT JOIN lugares l ON p.lugar_id = l.id
            LEFT JOIN talleres t ON p.taller_id = t.id
            WHERE p.itinerario_id = ? AND p.orden = 1
        """,
            [it_id],
            fetchall=False,
        )

        if primera_img and primera_img.get("imagen"):
            ejecutar_comando(
                "UPDATE itinerarios SET imagen_portada = ? WHERE id = ?",
                [primera_img["imagen"], it_id],
            )
            actualizados += 1

    return ok({"actualizados": actualizados})


@login_requerido
def toggle_like(id):
    existe = ejecutar_query(
        "SELECT 1 FROM favoritos_itinerario WHERE usuario_id=? AND itinerario_id=?",
        [request.usuario_id, id],
        fetchall=False,
    )
    if existe:
        ejecutar_comando(
            "DELETE FROM favoritos_itinerario WHERE usuario_id=? AND itinerario_id=?",
            [request.usuario_id, id],
        )
    else:
        ejecutar_comando(
            "INSERT INTO favoritos_itinerario (usuario_id, itinerario_id) VALUES (?,?)",
            [request.usuario_id, id],
        )
    return ok(None)
