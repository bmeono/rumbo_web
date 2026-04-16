import sys

sys.path.insert(0, "C:/Users/Brian/Desktop/Proyecto/rumbo/backend")
from database.connection import ejecutar_query

it_id = 1007

print("4. Get paradas...")
paradas = ejecutar_query(
    """SELECT p.id, p.dia, p.orden, p.hora_llegada, p.hora_salida, p.notas,
              p.lugar_id, p.taller_id,
              l.nombre AS lugar_nombre, l.imagen_portada, l.descripcion AS lugar_descripcion,
              l.direccion AS lugar_direccion, l.latitud AS lugar_latitud, l.longitud AS lugar_longitud,
              t.nombre AS taller_nombre, t.imagen_portada AS taller_imagen,
              t.descripcion AS taller_descripcion, t.instructor, t.horario, t.precio AS taller_precio,
              t.direccion AS taller_direccion, t.contacto AS taller_contacto
       FROM paradas p 
       LEFT JOIN lugares l ON p.lugar_id = l.id
       LEFT JOIN talleres t ON p.taller_id = t.id
       WHERE p.itinerario_id = ? ORDER BY p.dia, p.orden""",
    [it_id],
)
print("   OK - paradas count:", len(paradas))

print("5. Get likes...")
likes = ejecutar_query(
    "SELECT COUNT(*) as total FROM favoritos_itinerario WHERE itinerario_id = ?",
    [it_id],
    fetchall=False,
)
print("   OK - likes:", likes)

print("\nTodo OK!")
