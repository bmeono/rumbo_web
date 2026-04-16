import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_query

# Check talleres columns
cols = ejecutar_query(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'talleres'"
)
print("Talleres columns:", [c["COLUMN_NAME"] for c in cols])

# Check lugares columns
cols2 = ejecutar_query(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'lugares'"
)
print("Lugares columns:", [c["COLUMN_NAME"] for c in cols2])
