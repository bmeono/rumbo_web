import pyodbc
import bcrypt

conn = pyodbc.connect(
    "DRIVER={ODBC Driver 17 for SQL Server};SERVER=DESKTOP-629BUKD;DATABASE=RUMBO;UID=sa;PWD=2309Bri@ncisc0"
)
cursor = conn.cursor()

# Create normal user
hash_pwd = bcrypt.hashpw("password123".encode("utf-8"), bcrypt.gensalt()).decode(
    "utf-8"
)
cursor.execute(
    "INSERT INTO usuarios (nombre, email, password_hash, rol_id, metodo_registro, verificado) VALUES (?, ?, ?, 2, 'email', 1)",
    ["Usuario Normal", "usuario@ejemplo.com", hash_pwd],
)
print("Created user: usuario@ejemplo.com")

# Create agencia
hash_pwd_agencia = bcrypt.hashpw(
    "password123".encode("utf-8"), bcrypt.gensalt()
).decode("utf-8")
cursor.execute(
    "INSERT INTO usuarios (nombre, email, password_hash, rol_id, metodo_registro, verificado, nombre_empresa, ruc, telefono, direccion, sitio_web) VALUES (?, ?, ?, 3, 'email', 1, ?, ?, ?, ?, ?)",
    [
        "Carlos Mendoza",
        "agencia@ejemplo.com",
        hash_pwd_agencia,
        "Viajes Peru Explora",
        "20123456789",
        "+51 999 888 777",
        "Av. Javier Prado 123, Lima",
        "https://peruexplora.com",
    ],
)
print("Created agencia: agencia@ejemplo.com")

conn.commit()
conn.close()
print("Done")
