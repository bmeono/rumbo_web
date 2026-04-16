import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")

import bcrypt
from database.connection import ejecutar_comando

password = "test123"
password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode(
    "utf-8"
)

print(f"Password hash generado: {password_hash[:50]}...")

ejecutar_comando("UPDATE usuarios SET password_hash = ? WHERE id = 2", [password_hash])
print("Admin actualizado con contraseña: test123")

ejecutar_comando("UPDATE usuarios SET password_hash = ? WHERE id = 3", [password_hash])
print("Usuario demo actualizado con contraseña: test123")

ejecutar_comando("UPDATE usuarios SET password_hash = ? WHERE id = 4", [password_hash])
print("Agencia actualizada con contraseña: test123")

print("\nTodas las contraseñas reseteadas a: test123")
