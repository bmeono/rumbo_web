import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_query

print("=== Verificando tabla solicitudes_tour ===\n")

# Check if table exists
tables = ejecutar_query("SELECT name FROM sys.tables WHERE name = 'solicitudes_tour'")
if tables:
    print("OK - La tabla 'solicitudes_tour' ya existe")

    # Check data
    count = ejecutar_query("SELECT COUNT(*) as total FROM solicitudes_tour")
    print("   Registros:", count[0]["total"])

    # Check if stored procedure exists
    sp = ejecutar_query(
        "SELECT name FROM sys.objects WHERE type = 'P' AND name = 'sp_solicitudes_crear'"
    )
    if sp:
        print("OK - Stored procedure 'sp_solicitudes_crear' existe")
    else:
        print("NO EXISTE - Stored procedure 'sp_solicitudes_crear' - hay que crearlo")
else:
    print("NO EXISTE - La tabla 'solicitudes_tour' - hay que crearla")

print("\n=== Fin de verificacion ===")
