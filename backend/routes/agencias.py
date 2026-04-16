
# ============================================================
#  backend/routes/agencias.py
# ============================================================
from flask import Blueprint, request
from database.connection import ejecutar_query, insertar_y_obtener_id, ejecutar_comando
from utils.response_helper import ok, error
from middlewares.auth_middleware import login_requerido, solo_admin

agencias_bp = Blueprint("agencias", __name__)

@agencias_bp.route("/", methods=["GET"])
def listar():
    validada = request.args.get("validada")
    where = ["activo = 1"]
    params = []
    if validada is not None: where.append("validada = ?"); params.append(1 if validada == "1" else 0)
    sql = "SELECT * FROM agencias WHERE " + " AND ".join(where)
    return ok(ejecutar_query(sql, params))

@agencias_bp.route("/", methods=["POST"])
@login_requerido
def crear():
    body     = request.get_json()
    nuevo_id = insertar_y_obtener_id(
        "INSERT INTO agencias (usuario_id, razon_social, ruc, telefono, sitio_web, descripcion) VALUES (?,?,?,?,?,?)",
        [request.usuario_id, body.get("razon_social"), body.get("ruc"),
         body.get("telefono"), body.get("sitio_web"), body.get("descripcion")]
    )
    return ok({"id": nuevo_id}, "Solicitud enviada. Pendiente de validación.", 201)

@agencias_bp.route("/<int:id>/validar", methods=["PUT"])
@login_requerido
@solo_admin
def validar(id):
    ejecutar_comando(
        "UPDATE agencias SET validada=1, validada_en=GETDATE(), validada_por=? WHERE id=?",
        [request.usuario_id, id]
    )
    return ok(None, "Agencia validada")

@agencias_bp.route("/<int:id>", methods=["DELETE"])
@login_requerido
@solo_admin
def eliminar(id):
    ejecutar_comando("UPDATE agencias SET activo = 0 WHERE id = ?", [id])
    return ok(None, "Agencia desactivada")

