# ============================================================
#  backend/middlewares/auth_middleware.py
# ============================================================
#  backend/middlewares/auth_middleware.py
# ============================================================
"""
Este archivo define los DECORADORES de autenticación.
Un decorador es una función que envolver otra función para añadirle funcionalidad.

Aquí se define:
- login_requerido: Protege rutas que requieren que el usuario haya hecho login

FLUJO:
1. Frontend envía request con header "Authorization: Bearer <token>"
2. Este decorador extrae el token del header
3. Llama a verificar_token() del archivo jwt_helper.py
4. Si el token es válido, permite el acceso a la ruta
5. Si el token es inválido/expirado, retorna error 401
"""

from functools import wraps  # Necesario para crear decoradores
from flask import request
from utils.jwt_helper import verificar_token
from utils.response_helper import error


# ====================================================================
# DECORADOR: login_requerido
# ====================================================================
def login_requerido(f):
    """
    Este decorador se usa en las rutas que requieren autenticación.
    Ejemplo de uso en itinerarios.py:

        @itinerarios_bp.route("/", methods=["POST"])
        @login_requerido   <-- Aquí se aplica el decorador
        def crear():
            # Aquí el código solo se ejecuta si el token es válido
            ...
    """

    @wraps(f)  # Preserva el nombre de la función original
    def decorador(*args, **kwargs):
        # Paso 1: Obtener el header "Authorization"
        # El frontend envía: "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
        auth_header = request.headers.get("Authorization", "")

        # Paso 2: Extraer solo el token (quitar "Bearer ")
        token = auth_header.replace("Bearer ", "")

        print(
            f"[Auth] Header Authorization recibido: '{auth_header[:30]}...'"
            if auth_header
            else "[Auth] No hay Authorization header"
        )

        # Paso 3: Verificar si hay token
        if not token:
            print("[Auth] ❌ ERROR: No hay token - retornar 401")
            return error("Token requerido", 401)

        # Paso 4: Verificar si el token es válido
        try:
            # Llamar a jwt_helper.py para verificar
            payload = verificar_token(token)

            # Si llegamos aquí, el token es válido
            # Guardar datos del usuario en el request para usarlos en la ruta
            request.usuario_id = payload["usuario_id"]
            request.rol = payload["rol"]

            print(
                f"[Auth] ✅ Token válido! usuario_id={request.usuario_id}, rol={request.rol}"
            )

        except Exception as e:
            # El token es inválido o expirado
            print(f"[Auth] ❌ ERROR: Token inválido - {e}")
            return error("Token inválido o expirado", 401)

        # Paso 5: Ejecutar la función original (la ruta protegida)
        return f(*args, **kwargs)

    return decorador


def solo_admin(f):
    @wraps(f)
    def decorador(*args, **kwargs):
        if getattr(request, "rol", None) not in [1, "1", "admin"]:
            return error("Acceso denegado", 403)
        return f(*args, **kwargs)

    return decorador


def solo_agencia_o_admin(f):
    @wraps(f)
    def decorador(*args, **kwargs):
        rol = getattr(request, "rol", None)
        if rol not in [1, "1", "admin", 3, "3", "agencia"]:
            return error("Acceso denegado. Solo agencias y administradores.", 403)
        return f(*args, **kwargs)

    return decorador
