import pyodbc

conn = pyodbc.connect(
    "DRIVER={ODBC Driver 17 for SQL Server};SERVER=DESKTOP-629BUKD;DATABASE=RUMBO;UID=sa;PWD=2309Bri@ncisc0"
)
cursor = conn.cursor()

print("=== CATEGORIAS (formato API) ===")
cursor.execute("SELECT id, nombre, icono, color FROM categorias WHERE activo = 1")
for r in cursor.fetchall():
    print(f"id={r[0]}, nombre={r[1]}, icono={r[2]}, color={r[3]}")

print("\n=== API Response simulation ===")
print(
    {
        "success": True,
        "data": [
            {"id": r[0], "nombre": r[1], "icono": r[2], "color": r[3]}
            for r in cursor.execute(
                "SELECT id, nombre, icono, color FROM categorias WHERE activo = 1"
            ).fetchall()
        ],
    }
)

conn.close()
