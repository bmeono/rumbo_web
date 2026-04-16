# ============================================================
#  backend/utils/jwt_helper.py
# ============================================================
"""
Este archivo tiene 2 funciones principales:
1. generar_token(usuario_id, rol) → Crea un JWT token para un usuario
2. verificar_token(token) → Verifica si un token es válido

El token JWT contiene:
- usuario_id: ID del usuario en la base de datos
- rol: "admin", "agencia", o "usuario"
- exp: fecha de expiración (7 días desde creación)

La verificación usa JWT_SECRET del archivo .env
"""

import jwt, os
from datetime import datetime, timedelta
from dotenv import load_dotenv

# Cargar variables de entorno desde el directorio del proyecto
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
env_path = os.path.join(backend_dir, ".env")
load_dotenv(env_path)

SECRET = os.getenv("JWT_SECRET")
if not SECRET:
    # Si no hay JWT_SECRET en .env, usar valor por defecto (NO RECOMENDADO en producción)
    print(
        "[JWT] ⚠️  ADVERTENCIA: No se encontró JWT_SECRET en .env, usando valor por defecto"
    )
    SECRET = "rumbo_secret_key_2024_turismo"
else:
    print(f"[JWT] ✅ JWT_SECRET cargado correctamente")


# ====================================================================
# GENERAR TOKEN - Crear un token JWT para un usuario
# ====================================================================
def generar_token(usuario_id, rol):
    """
    Crea un nuevo token JWT.
    Argumentos:
      - usuario_id: ID numérico del usuario (ej: 4)
      - rol: rol del usuario ("admin", "agencia", "usuario")
    Retorna:
      - String con el token JWT (ej: "eyJhbGciOiJIUzI1NiIs...")
    """
    payload = {
        "usuario_id": usuario_id,
        "rol": rol,
        "exp": datetime.utcnow() + timedelta(days=7),  # Expira en 7 días
    }
    token = jwt.encode(payload, SECRET, algorithm="HS256")
    print(f"[JWT] ✅ Token generado para usuario_id={usuario_id}, rol={rol}")
    return token


# ====================================================================
# VERIFICAR TOKEN - Validar un token JWT
# ====================================================================
def verificar_token(token):
    """
    Verifica si un token JWT es válido.
    Argumentos:
      - token: String con el token JWT
    Retorna:
      - Diccionario con el payload (usuario_id, rol, exp)
    Lanza excepción si:
      - Token expirado
      - Token modificado/inválido
      - JWT_SECRET incorrecto
    """
    print(f"[JWT] 🔍 Verificando token: {token[:50]}...")
    print(f"[JWT] 🔍 Usando SECRET: {SECRET}")
    try:
        result = jwt.decode(token, SECRET, algorithms=["HS256"])
        print(f"[JWT] ✅ Token VÁLIDO! Payload: {result}")
        return result
    except jwt.ExpiredSignatureError:
        print("[JWT] ❌ Token expirado")
        raise Exception("Token expirado")
    except jwt.InvalidTokenError as e:
        print(f"[JWT] ❌ Token inválido: {e}")
        raise Exception(f"Token inválido: {e}")
