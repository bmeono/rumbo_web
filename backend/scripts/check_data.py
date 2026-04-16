import pyodbc

conn = pyodbc.connect(
    "DRIVER={ODBC Driver 17 for SQL Server};SERVER=DESKTOP-629BUKD;DATABASE=RUMBO;UID=sa;PWD=2309Bri@ncisc0"
)
cursor = conn.cursor()

print("=== CATEGORIAS ===")
cursor.execute("SELECT * FROM categorias")
for r in cursor.fetchall():
    print(r)

print("\n=== DEPARTAMENTOS ===")
cursor.execute("SELECT COUNT(*) FROM departamentos")
print(f"Total: {cursor.fetchone()[0]}")

print("\n=== PROVINCIAS ===")
cursor.execute("SELECT COUNT(*) FROM provincias")
print(f"Total: {cursor.fetchone()[0]}")

print("\n=== DISTRITOS ===")
cursor.execute("SELECT COUNT(*) FROM distritos")
print(f"Total: {cursor.fetchone()[0]}")

conn.close()
