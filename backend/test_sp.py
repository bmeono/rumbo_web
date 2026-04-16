import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_sp

print("=== Probando sp_solicitudes_crear ===\n")

# Test with tour_id = 3 (from the error)
try:
    result = ejecutar_sp(
        "sp_solicitudes_crear",
        [
            3,  # tour_id
            None,  # usuario_id
            "Test User",  # nombre_cliente
            "test@test.com",  # email_cliente
            "123456789",  # telefono
            1,  # cantidad_personas
            None,  # fecha_preferida
            "Testing",  # mensaje
        ],
    )
    print("OK - Resultado:", result)
except Exception as e:
    print("ERROR:", str(e))

print("\n=== Fin de prueba ===")
