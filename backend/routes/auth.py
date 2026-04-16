# ============================================================
#  backend/routes/auth.py
# ============================================================
import os
from flask import Blueprint, request, redirect, session, url_for, jsonify
from database.connection import ejecutar_query, insertar_y_obtener_id, ejecutar_comando
from utils.response_helper import ok, error
from utils.jwt_helper import generar_token
import bcrypt
import requests

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/login", methods=["POST"])
def login():
    body = request.get_json()
    email = body.get("email", "").strip()
    pwd = body.get("password", "")

    sql = """
        SELECT u.id, u.nombre, u.email, u.password_hash, r.nombre AS rol
        FROM usuarios u
        JOIN roles r ON u.rol_id = r.id
        WHERE u.email = ? AND u.activo = 1 AND u.metodo_registro = 'email'
    """
    usuario = ejecutar_query(sql, [email], fetchall=False)
    if not usuario:
        return error("Credenciales incorrectas", 401)

    if not bcrypt.checkpw(
        pwd.encode("utf-8"), usuario["password_hash"].encode("utf-8")
    ):
        return error("Credenciales incorrectas", 401)

    token = generar_token(usuario["id"], usuario["rol"])
    return ok(
        {
            "token": token,
            "usuario": {
                "id": usuario["id"],
                "nombre": usuario["nombre"],
                "email": usuario["email"],
                "rol": usuario["rol"],
            },
        }
    )


@auth_bp.route("/registro", methods=["POST"])
def registro():
    body = request.get_json()
    nombre = body.get("nombre", "").strip()
    email = body.get("email", "").strip()
    pwd = body.get("password", "")
    rol = body.get("rol", "usuario")

    if not nombre or not email or not pwd:
        return error("Todos los campos son obligatorios")

    if len(pwd) < 6:
        return error("La contraseña debe tener al menos 6 caracteres")

    rol_id = 2
    if rol == "agencia":
        rol_id = 3

    existe = ejecutar_query(
        "SELECT id FROM usuarios WHERE email = ? AND metodo_registro = 'email'",
        [email],
        fetchall=False,
    )
    if existe:
        return error("El email ya está registrado")

    hash_pwd = bcrypt.hashpw(pwd.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    if rol == "agencia":
        nuevo_id = insertar_y_obtener_id(
            """INSERT INTO usuarios (nombre, email, password_hash, rol_id, metodo_registro, verificado, 
               nombre_empresa, ruc, telefono, direccion, sitio_web) 
               VALUES (?, ?, ?, ?, 'email', 1, ?, ?, ?, ?, ?)""",
            [
                nombre,
                email,
                hash_pwd,
                rol_id,
                body.get("nombre_empresa", ""),
                body.get("ruc", ""),
                body.get("telefono", ""),
                body.get("direccion", ""),
                body.get("sitio_web", ""),
            ],
        )
    else:
        nuevo_id = insertar_y_obtener_id(
            "INSERT INTO usuarios (nombre, email, password_hash, rol_id, metodo_registro, verificado) VALUES (?, ?, ?, ?, 'email', 1)",
            [nombre, email, hash_pwd, rol_id],
        )

    token = generar_token(nuevo_id, rol)
    return ok(
        {
            "token": token,
            "usuario": {
                "id": nuevo_id,
                "nombre": nombre,
                "email": email,
                "rol": rol,
            },
        },
        "Registro exitoso",
        201,
    )
    if existe:
        return error("El email ya está registrado")

    hash_pwd = bcrypt.hashpw(pwd.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    nuevo_id = insertar_y_obtener_id(
        "INSERT INTO usuarios (nombre, email, password_hash, rol_id, metodo_registro, verificado) VALUES (?, ?, ?, 2, 'email', 1)",
        [nombre, email, hash_pwd],
    )
    token = generar_token(nuevo_id, "usuario")
    return ok(
        {
            "token": token,
            "usuario": {
                "id": nuevo_id,
                "nombre": nombre,
                "email": email,
                "rol": "usuario",
            },
        },
        status=201,
    )


# ============================================================
#  GOOGLE OAUTH
# ============================================================


@auth_bp.route("/google")
def google_auth():
    """Inicia el flujo de OAuth de Google"""
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    redirect_uri = os.getenv(
        "GOOGLE_REDIRECT_URI", "http://localhost:5000/api/auth/google/callback"
    )

    scopes = [
        "openid",
        "https://www.googleapis.com/auth/userinfo.email",
        "https://www.googleapis.com/auth/userinfo.profile",
    ]

    auth_url = (
        "https://accounts.google.com/o/oauth2/v2/auth?"
        f"client_id={client_id}&"
        f"redirect_uri={redirect_uri}&"
        f"response_type=code&"
        f"scope={' '.join(scopes)}&"
        f"access_type=online&"
        f"prompt=select_account"
    )

    return jsonify({"url": auth_url})


@auth_bp.route("/google/callback", methods=["GET"])
def google_callback():
    """Callback de Google OAuth"""
    code = request.args.get("code")
    if not code:
        return error("Código de autorización no recibido", 400)

    client_id = os.getenv("GOOGLE_CLIENT_ID")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET")
    redirect_uri = os.getenv(
        "GOOGLE_REDIRECT_URI", "http://localhost:5000/api/auth/google/callback"
    )

    # Intercambiar código por tokens
    token_url = "https://oauth2.googleapis.com/token"
    token_data = {
        "code": code,
        "client_id": client_id,
        "client_secret": client_secret,
        "redirect_uri": redirect_uri,
        "grant_type": "authorization_code",
    }

    try:
        token_response = requests.post(token_url, data=token_data)
        token_json = token_response.json()

        if "access_token" not in token_json:
            return error("Error al obtener token de Google", 400)

        access_token = token_json["access_token"]

        # Obtener información del usuario
        userinfo_url = "https://www.googleapis.com/oauth2/v2/userinfo"
        headers = {"Authorization": f"Bearer {access_token}"}
        userinfo_response = requests.get(userinfo_url, headers=headers)
        userinfo = userinfo_response.json()

        google_id = userinfo.get("id")
        google_email = userinfo.get("email")
        nombre = userinfo.get("name", google_email.split("@")[0])
        foto_perfil = userinfo.get("picture")

        if not google_email:
            return error("No se pudo obtener el email de Google", 400)

        # Verificar si el usuario ya existe por google_id
        usuario = ejecutar_query(
            "SELECT id, nombre, email, rol_id FROM usuarios WHERE google_id = ?",
            [google_id],
            fetchall=False,
        )

        if not usuario:
            # Verificar si existe un usuario con el mismo email (registro normal)
            existente = ejecutar_query(
                "SELECT id FROM usuarios WHERE email = ?",
                [google_email],
                fetchall=False,
            )
            if existente:
                # Vincular cuenta existente con Google
                ejecutar_comando(
                    "UPDATE usuarios SET google_id = ?, metodo_registro = 'google', verificado = 1 WHERE id = ?",
                    [google_id, existente["id"]],
                )
                usuario = ejecutar_query(
                    "SELECT id, nombre, email, rol_id FROM usuarios WHERE id = ?",
                    [existente["id"]],
                    fetchall=False,
                )
            else:
                # Crear nuevo usuario con Google
                nuevo_id = insertar_y_obtener_id(
                    """INSERT INTO usuarios (nombre, email, google_id, foto_perfil, rol_id, metodo_registro, verificado)
                       VALUES (?, ?, ?, ?, 2, 'google', 1)""",
                    [nombre, google_email, google_id, foto_perfil],
                )
                usuario = ejecutar_query(
                    "SELECT id, nombre, email, rol_id FROM usuarios WHERE id = ?",
                    [nuevo_id],
                    fetchall=False,
                )

        rol = ejecutar_query(
            "SELECT nombre FROM roles WHERE id = ?", [usuario["rol_id"]], fetchall=False
        )
        rol_nombre = rol["nombre"] if rol else "usuario"

        token = generar_token(usuario["id"], rol_nombre)

        return ok(
            {
                "token": token,
                "usuario": {
                    "id": usuario["id"],
                    "nombre": usuario["nombre"],
                    "email": usuario["email"],
                    "rol": rol_nombre,
                    "foto_perfil": foto_perfil,
                },
            }
        )

    except Exception as e:
        return error(f"Error en autenticación Google: {str(e)}", 500)


@auth_bp.route("/google/verificar", methods=["POST"])
def google_verificar_token():
    """Verifica un token de Google ID directamente (para frontend)"""
    body = request.get_json()
    google_token = body.get("token")

    if not google_token:
        return error("Token de Google requerido")

    try:
        # Verificar token con Google
        response = requests.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"access_token": google_token},
        )

        if response.status_code != 200:
            return error("Token de Google inválido", 401)

        token_info = response.json()
        google_id = token_info.get("sub")

        if not google_id:
            return error("Token inválido", 401)

        # Buscar o crear usuario
        usuario = ejecutar_query(
            "SELECT id, nombre, email, rol_id FROM usuarios WHERE google_id = ?",
            [google_id],
            fetchall=False,
        )

        if not usuario:
            # Obtener datos del usuario con el token
            userinfo = requests.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {google_token}"},
            ).json()

            google_email = userinfo.get("email")
            nombre = userinfo.get("name", google_email.split("@")[0])
            foto_perfil = userinfo.get("picture")

            if not google_email:
                return error("No se pudo obtener email", 400)

            nuevo_id = insertar_y_obtener_id(
                """INSERT INTO usuarios (nombre, email, google_id, foto_perfil, rol_id, metodo_registro, verificado)
                   VALUES (?, ?, ?, ?, 2, 'google', 1)""",
                [nombre, google_email, google_id, foto_perfil],
            )
            usuario = {
                "id": nuevo_id,
                "nombre": nombre,
                "email": google_email,
                "rol_id": 2,
            }

        rol = ejecutar_query(
            "SELECT nombre FROM roles WHERE id = ?", [usuario["rol_id"]], fetchall=False
        )
        rol_nombre = rol["nombre"] if rol else "usuario"

        token = generar_token(usuario["id"], rol_nombre)

        return ok(
            {
                "token": token,
                "usuario": {
                    "id": usuario["id"],
                    "nombre": usuario["nombre"],
                    "email": usuario["email"],
                    "rol": rol_nombre,
                },
            }
        )

    except Exception as e:
        return error(f"Error: {str(e)}", 500)
