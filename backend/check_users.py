import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_query

usuarios = ejecutar_query(
    "SELECT id, nombre, email, rol_id FROM usuarios WHERE activo = 1"
)
print("=== USUARIOS REGISTRADOS ===")
for u in usuarios:
    print(f"ID: {u['id']} | {u['nombre']} | {u['email']} | rol_id: {u['rol_id']}")

print("\n=== NOTAS ===")
print("- rol_id 1 = Admin")
print("- rol_id 2 = Usuario")
print("- rol_id 3 = Agencia")
print("- Las contraseñas no se pueden recuperar (están hasheadas)")
print("- Para usuario de prueba, usa el que ya conoces o crea uno nuevo")
