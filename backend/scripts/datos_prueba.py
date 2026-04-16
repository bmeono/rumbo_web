import pyodbc
import os
import uuid

conn = pyodbc.connect(
    "DRIVER={ODBC Driver 17 for SQL Server};SERVER=DESKTOP-629BUKD;DATABASE=RUMBO;UID=sa;PWD=2309Bri@ncisc0"
)
cursor = conn.cursor()

ADMIN_ID = 2  # Admin tiene ID 2

UPLOAD_DIR = r"C:\Users\Brian\Desktop\Proyecto\rumbo\backend\uploads"
lugares_dir = os.path.join(UPLOAD_DIR, "lugares")
talleres_dir = os.path.join(UPLOAD_DIR, "talleres")
os.makedirs(lugares_dir, exist_ok=True)
os.makedirs(talleres_dir, exist_ok=True)

BASE_URL = "/uploads"

# District IDs (corrected from database):
# 1474: Arequipa (Arequipa, Arequipa)
# 1837: Cusco (Cusco, Cusco)
# 2482: Lima (Lima, Lima)
# 2706: Tambopata (Tambopata, Madre de Dios)
# 2840: Puno (Puno, Puno)
# 2473: Lambayeque (Lambayeque, Lambayeque)
# 2336: Trujillo (Trujillo, La Libertad)
# 1689: Cajamarca (Cajamarca, Cajamarca)
# 2166: Nazca (Nazca, Ica)
# 2139: Ica (Ica, Ica) - for Huacachina

lugares = [
    {
        "nombre": "Monasterio de Santa Catalina",
        "descripcion": "Maravilloso monasterio del siglo XVI en Arequipa.",
        "direccion": "Santa Catalina 301, Arequipa",
        "latitud": -16.3988,
        "longitud": -71.5369,
        "distrito_id": 1474,
        "categorias": [1, 5],
    },
    {
        "nombre": "Canon del Colca",
        "descripcion": "Uno de los canones mas profundos del mundo.",
        "direccion": "Canon del Colca, Arequipa",
        "latitud": -15.196,
        "longitud": -71.693,
        "distrito_id": 1474,
        "categorias": [1, 4],
    },
    {
        "nombre": "Plaza de Armas de Arequipa",
        "descripcion": "Hermosa plaza rodeada de edificios coloniales.",
        "direccion": "Plaza de Armas, Arequipa",
        "latitud": -16.3988,
        "longitud": -71.5369,
        "distrito_id": 1474,
        "categorias": [5, 8],
    },
    {
        "nombre": "Machu Picchu",
        "descripcion": "La ciudadela inca mas emblematico del mundo.",
        "direccion": "Machu Picchu, Cusco",
        "latitud": -13.1631,
        "longitud": -72.545,
        "distrito_id": 1837,
        "categorias": [1, 5, 4],
    },
    {
        "nombre": "Plaza de Armas del Cusco",
        "descripcion": "El corazon de la ciudad.",
        "direccion": "Plaza de Armas, Cusco",
        "latitud": -13.5167,
        "longitud": -71.9783,
        "distrito_id": 1837,
        "categorias": [5, 8],
    },
    {
        "nombre": "Valle Sagrado de los Incas",
        "descripcion": "Valle fertil con multiples sitios arqueologicos.",
        "direccion": "Valle Sagrado, Cusco",
        "latitud": -13.2589,
        "longitud": -72.0533,
        "distrito_id": 1837,
        "categorias": [1, 4, 5],
    },
    {
        "nombre": "Plaza Mayor de Lima",
        "descripcion": "Plaza principal de Lima.",
        "direccion": "Plaza Mayor, Lima",
        "latitud": -12.0464,
        "longitud": -77.0428,
        "distrito_id": 2482,
        "categorias": [5, 8],
    },
    {
        "nombre": "Museo Larco",
        "descripcion": "Museo con la mayor coleccion de arte precolombino.",
        "direccion": "Av. Bolivar 1515, Lima",
        "latitud": -12.0733,
        "longitud": -77.0683,
        "distrito_id": 2482,
        "categorias": [3, 5],
    },
    {
        "nombre": "Circuito Magico del Agua",
        "descripcion": "Parque con la fuente de agua mas grande del mundo.",
        "direccion": "Av. Canada 1510, Lima",
        "latitud": -12.0758,
        "longitud": -77.0247,
        "distrito_id": 2482,
        "categorias": [7, 5],
    },
    {
        "nombre": "Lineas de Nazca",
        "descripcion": "Geoglifos enigmaticos en el desierto.",
        "direccion": "Nazca, Ica",
        "latitud": -14.7218,
        "longitud": -75.1089,
        "distrito_id": 2166,
        "categorias": [1, 5],
    },
    {
        "nombre": "Huacachina",
        "descripcion": "Oasis en medio del desierto.",
        "direccion": "Huacachina, Ica",
        "latitud": -14.0871,
        "longitud": -75.7598,
        "distrito_id": 2139,
        "categorias": [4, 7],
    },
    {
        "nombre": "Islas Flotantes de los Uros",
        "descripcion": "Islas artificiales de totora.",
        "direccion": "Lago Titicaca, Puno",
        "latitud": -15.8197,
        "longitud": -70.0177,
        "distrito_id": 2840,
        "categorias": [1, 5, 6],
    },
    {
        "nombre": "Sillustani",
        "descripcion": "Necropolis preinca con torres funerarias.",
        "direccion": "Sillustani, Puno",
        "latitud": -15.7383,
        "longitud": -70.3644,
        "distrito_id": 2840,
        "categorias": [1, 5],
    },
    {
        "nombre": "Reserva Nacional Tambopata",
        "descripcion": "Selva tropical con biodiversidad.",
        "direccion": "Tambopata, Madre de Dios",
        "latitud": -13.0475,
        "longitud": -69.5813,
        "distrito_id": 2706,
        "categorias": [4, 6, 1],
    },
    {
        "nombre": "Museo Tumbas Reales de Senor de Sipan",
        "descripcion": "Museo con los restos del Senor de Sipan.",
        "direccion": "Lambayeque",
        "latitud": -6.7095,
        "longitud": -79.9063,
        "distrito_id": 2473,
        "categorias": [3, 5],
    },
    {
        "nombre": "Chan Chan",
        "descripcion": "La ciudad de adobe mas grande de America.",
        "direccion": "Trujillo, La Libertad",
        "latitud": -8.1115,
        "longitud": -79.1105,
        "distrito_id": 2336,
        "categorias": [1, 5],
    },
    {
        "nombre": "Huacas del Sol y de la Luna",
        "descripcion": "Complejo arqueologico moche.",
        "direccion": "Av. Fatima 400, Trujillo",
        "latitud": -8.1393,
        "longitud": -79.0685,
        "distrito_id": 2336,
        "categorias": [1, 5],
    },
    {
        "nombre": "Cumbemayo",
        "descripcion": "Complejo arqueologico con canales ancestrales.",
        "direccion": "Cumbemayo, Cajamarca",
        "latitud": -7.15,
        "longitud": -78.4833,
        "distrito_id": 1689,
        "categorias": [1, 5],
    },
]

print(f"Insertando {len(lugares)} lugares... (admin_id={ADMIN_ID})")
for lugar in lugares:
    filename = f"{uuid.uuid4().hex}.jpg"
    img_url = f"{BASE_URL}/lugares/{filename}"
    cursor.execute(
        """
        INSERT INTO lugares (nombre, descripcion, direccion, latitud, longitud, imagen_portada, distrito_id, creado_por, activo)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    """,
        (
            lugar["nombre"],
            lugar["descripcion"],
            lugar["direccion"],
            lugar["latitud"],
            lugar["longitud"],
            img_url,
            lugar["distrito_id"],
            ADMIN_ID,
        ),
    )
    lugar_id = cursor.execute("SELECT @@IDENTITY").fetchone()[0]
    for cat_id in lugar["categorias"]:
        cursor.execute(
            "INSERT INTO lugar_categorias (lugar_id, categoria_id) VALUES (?, ?)",
            (lugar_id, cat_id),
        )
conn.commit()
print(f"{len(lugares)} lugares insertados")

talleres = [
    {
        "nombre": "Taller de Textiles Andinos",
        "descripcion": "Aprende a tejer textiles tradicionales.",
        "lugar": "Cusco",
        "precio": 150,
        "duracion": 4,
    },
    {
        "nombre": "Clase de Cocina Peruana",
        "descripcion": "Preparacion de ceviche y lomo saltado.",
        "lugar": "Lima",
        "precio": 200,
        "duracion": 3,
    },
    {
        "nombre": "Tour de Observacion de Condores",
        "descripcion": "Avistamiento de condores en el Canon del Colca.",
        "lugar": "Canon del Colca",
        "precio": 80,
        "duracion": 6,
    },
    {
        "nombre": "Taller de Ceramica Mochica",
        "descripcion": "Modela tu propia pieza de ceramica.",
        "lugar": "Lambayeque",
        "precio": 120,
        "duracion": 3,
    },
    {
        "nombre": "Caminata a Machu Picchu",
        "descripcion": "Trek de 4 dias por el Camino Inca.",
        "lugar": "Cusco",
        "precio": 450,
        "duracion": 96,
    },
    {
        "nombre": "Avistamiento de Fauna en Tambopata",
        "descripcion": "Expedicion de 3 dias por la selva.",
        "lugar": "Madre de Dios",
        "precio": 350,
        "duracion": 72,
    },
    {
        "nombre": "Clase de Marinera Limena",
        "descripcion": "Aprende los pasos basicos de la marinera.",
        "lugar": "Lima",
        "precio": 60,
        "duracion": 2,
    },
    {
        "nombre": "Tour Gastronomico por Lima",
        "descripcion": "Degustacion de comida criolla.",
        "lugar": "Lima",
        "precio": 90,
        "duracion": 4,
    },
]

print(f"Insertando {len(talleres)} talleres...")
for taller in talleres:
    filename = f"{uuid.uuid4().hex}.jpg"
    img_url = f"{BASE_URL}/talleres/{filename}"
    cursor.execute(
        """
        INSERT INTO talleres (nombre, descripcion, imagen_portada, precio, duracion_horas, creado_por, validado, activo)
        VALUES (?, ?, ?, ?, ?, ?, 1, 1)
    """,
        (
            taller["nombre"],
            taller["descripcion"],
            img_url,
            taller["precio"],
            taller["duracion"],
            ADMIN_ID,
        ),
    )
conn.commit()
print(f"{len(talleres)} talleres insertados")

cursor.execute("SELECT COUNT(*) FROM lugares")
print(f"Total lugares en BD: {cursor.fetchone()[0]}")
cursor.execute("SELECT COUNT(*) FROM talleres")
print(f"Total talleres en BD: {cursor.fetchone()[0]}")
conn.close()
print("Datos de prueba insertados!")
