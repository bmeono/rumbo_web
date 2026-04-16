# ============================================================
#  backend/database/connection.py  —  Conexión SQL Server
# ============================================================
import pyodbc
import os
from dotenv import load_dotenv

load_dotenv()


def get_connection():
    """Retorna una conexión a SQL Server."""
    conn_str = (
        f"DRIVER={{ODBC Driver 17 for SQL Server}};"
        f"SERVER={os.getenv('DB_SERVER')};"
        f"DATABASE={os.getenv('DB_NAME')};"
        f"UID={os.getenv('DB_USER')};"
        f"PWD={os.getenv('DB_PASSWORD')};"
    )
    return pyodbc.connect(conn_str)


def ejecutar_query(sql, params=None, fetchall=True):
    """Ejecuta un SELECT y devuelve lista de dicts."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(sql, params or [])
    columnas = [col[0] for col in cursor.description]
    if fetchall:
        filas = cursor.fetchall()
        result = [dict(zip(columnas, fila)) for fila in filas]
    else:
        fila = cursor.fetchone()
        result = dict(zip(columnas, fila)) if fila else None
    conn.close()
    return result


def ejecutar_comando(sql, params=None):
    """Ejecuta INSERT / UPDATE / DELETE. Devuelve filas afectadas."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(sql, params or [])
    conn.commit()
    filas = cursor.rowcount
    conn.close()
    return filas


def insertar_y_obtener_id(sql, params=None):
    """Ejecuta un INSERT y devuelve el ID generado (IDENTITY)."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(sql + "; SELECT SCOPE_IDENTITY()", params or [])
    cursor.nextset()
    nuevo_id = int(cursor.fetchone()[0])
    conn.commit()
    conn.close()
    return nuevo_id


def ejecutar_sp(sp_name, params=None):
    """Ejecuta un stored procedure y devuelve los resultados."""
    conn = get_connection()
    cursor = conn.cursor()
    param_str = ", ".join(["?" for _ in (params or [])])
    cursor.execute(f"EXEC {sp_name} {param_str}", params or [])

    results = []
    while cursor.description:
        columnas = [col[0] for col in cursor.description]
        filas = cursor.fetchall()
        if filas:
            results.append([dict(zip(columnas, fila)) for fila in filas])
        try:
            cursor.nextset()
        except:
            break

    conn.commit()
    conn.close()
    return results if len(results) > 1 else (results[0] if results else None)
