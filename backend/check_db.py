import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_query

# Check if table exists and has data
try:
    result = ejecutar_query("SELECT * FROM solicitudes_tour")
    print(f"Tabla solicitudes_tour existe. Registros: {len(result)}")
    if result:
        print("Primer registro:", result[0])
except Exception as e:
    print(f"Error: {e}")

# Check sp
try:
    from database.connection import ejecutar_sp

    sp = ejecutar_sp(
        "sp_solicitudes_crear",
        [3, None, "Test", "test@test.com", "123", 1, None, "test"],
    )
    print("SP sp_solicitudes_crear:", sp)
except Exception as e:
    print(f"Error en SP: {e}")
