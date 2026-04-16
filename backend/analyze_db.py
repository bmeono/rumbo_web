import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_query

print("=== ANALISIS DE BASE DE DATOS RUMBO ===\n")

# 1. Ver todas las tablas
print("1. TABLAS EN LA BASE DE DATOS:")
tables = ejecutar_query("SELECT name FROM sys.tables ORDER BY name")
for t in tables:
    print("   -", t["name"])

# 2. Ver todas las columnas de solicitudes_tour
print("\n2. COLUMNAS DE solicitudes_tour:")
cols = ejecutar_query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'solicitudes_tour'"
)
for c in cols:
    print("   -", c["column_name"], "-", c["data_type"])

# 3. Ver stored procedures relacionados con solicitudes
print("\n3. STORED PROCEDURES (contienen 'solicit' o 'tour'):")
sps = ejecutar_query(
    "SELECT name FROM sys.objects WHERE type = 'P' AND (name LIKE '%solicit%' OR name LIKE '%tour%')"
)
for sp in sps:
    print("   -", sp["name"])

# 4. Ver datos en la tabla si existe
print("\n4. DATOS EN solicitudes_tour:")
try:
    datos = ejecutar_query("SELECT * FROM solicitudes_tour")
    for d in datos:
        print("   ", d)
except Exception as e:
    print("   Error:", e)

print("\n=== FIN ===")
