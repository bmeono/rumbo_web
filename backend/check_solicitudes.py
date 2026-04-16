import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_query

tables = ejecutar_query("SELECT name FROM sys.tables WHERE name LIKE '%solicit%'")
print("Tablas encontradas:")
for t in tables:
    print(f"  - {t['name']}")
