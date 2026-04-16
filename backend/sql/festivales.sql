-- ============================================================
--  Tabla de Festivales / Festividades
-- ============================================================

-- Crear tabla
CREATE TABLE festivales (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(255) NOT NULL,
    descripcion NVARCHAR(MAX),
    tipo NVARCHAR(100),  -- cultural, religious, gastronomic, folkloric, etc.
    mes INT,  -- 1-12
    anio INT,
    duracion_dias INT DEFAULT 1,
    distrito_id INT,
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    fuente NVARCHAR(500),
    observaciones NVARCHAR(MAX),
    foto_principal NVARCHAR(500),
    fotos_adicionales NVARCHAR(MAX),  -- JSON array
    activo BIT DEFAULT 1,
    creado_en DATETIME DEFAULT GETDATE()
);

-- Agregar foreign key
ALTER TABLE festivales ADD CONSTRAINT FK_festivales_distritos 
    FOREIGN KEY (distrito_id) REFERENCES distritos(id);

-- Crear vista para listar con ubicacion completa
CREATE OR ALTER VIEW vw_festivales AS
SELECT 
    f.id, f.nombre, f.descripcion, f.tipo, f.mes, f.anio, f.duracion_dias,
    f.latitud, f.longitud, f.fuente, f.observaciones,
    f.foto_principal, f.fotos_adicionales, f.activo, f.creado_en,
    d.id AS distrito_id, d.nombre AS distrito,
    pr.id AS provincia_id, pr.nombre AS provincia,
    dep.id AS departamento_id, dep.nombre AS departamento,
    'Perú' AS pais
FROM festivales f
LEFT JOIN distritos d ON f.distrito_id = d.id
LEFT JOIN provincias pr ON d.provincia_id = pr.id
LEFT JOIN departamentos dep ON pr.departamento_id = dep.id
WHERE f.activo = 1;

-- Insertar datos de ejemplo
INSERT INTO festivales (nombre, descripcion, tipo, mes, anio, duracion_dias, distrito_id, latitud, longitud, fuente, observaciones, foto_principal) VALUES
('Inti Raymi', 'La Fiesta del Sol, celebracion ancestral en honor al dios sol durante el solsticio de invierno. Una de las festividades mas importantes del Peru.', 'cultural', 6, 2024, 7, (SELECT id FROM distritos WHERE nombre = 'Cusco'), -13.5319, -71.9675, 'https://municiocusco.gob.pe', 'Considerado el segundo festival mas grande del mundo despues de Rio de Janeiro. Replica la celebracion inca del solsticio.', '/uploads/festivales/inti_raymi.jpg'),
('Carnaval', 'Festividad carnavalesca con danzas, comparsas y la tradicional竞赛 de agua y serpentinas. Celebracion de la diversidad cultural.', 'folkloric', 2, 2024, 7, (SELECT id FROM distritos WHERE nombre = 'Cusco'), -13.5319, -71.9675, 'https://visit.peru.gob.pe', 'Una de las celebraciones mas alegres y coloridas del Peru, con raices prehispanicas.', '/uploads/festivales/carnaval.jpg'),
('Señor de los Temblores', 'Peregrinacion al Señor de los Temblores, patrono de Cusco. Una de las procesiones religiosas mas grandes del mundo.', 'religious', 4, 2024, 5, (SELECT id FROM distritos WHERE nombre = 'Cusco'), -13.5319, -71.9675, 'https://arzobispadocusco.pe', 'El Lunes Santo miles de cusqueños visten de morado y recorren las calles de la ciudad.', '/uploads/festivales/señor_temblores.jpg'),
('Fiesta de la Vendimia', 'Celebracion de la cosecha de la vid en el valle de Ica. Incluye pisado de uvas, competencias ecuestres y musica.', 'gastronomic', 3, 2024, 3, (SELECT id FROM distritos WHERE nombre = 'Ica'), -14.0677, -75.7282, 'https://www.peru.info', 'Tradicion que fusiona costumbres españolas e indigenous. Produccion de vinos y piscos.', '/uploads/festivales/vendimia.jpg'),
('Carnaval de Cajamarca', 'Uno de los carnavales mas tradicionales del Peru, con la famosa Huaura Hanco y danzas ancestrales.', 'folkloric', 2, 2024, 10, (SELECT id FROM distritos WHERE nombre = 'Cajamarca'), -7.1638, -78.5108, 'https://regioncajamarca.gob.pe', 'Declarado Patrimonio Cultural de la Nacion. Incluye el Baile de los Negritos y los Diablicos.', '/uploads/festivales/carnaval_cajamarca.jpg'),
('Semana Santa', 'Celebracion religiosa de la pasion, muerte y resurreccion de Cristo. Proceciones, vigilias y tradiciones gastronómicas.', 'religious', 3, 2024, 7, (SELECT id FROM distritos WHERE nombre = 'Cusco'), -13.5319, -71.9675, 'https://peru.travel', 'Ayacucho es considerado la ciudad con las celebraciones mas grandes y tradicionales del Peru.', '/uploads/festivales/semana_santa.jpg'),
('Danza de los Corazas', 'Danza ceremonial en honor a los antiguos warrior indigenous. Se realiza en la region de Puno.', 'cultural', 11, 2024, 4, (SELECT id FROM distritos WHERE nombre = 'Puno'), -15.8402, -70.0269, 'https://puno.gob.pe', 'Danza guerrera que honra a los antiguos combatientes del altiplano.', '/uploads/festivales/corazas.jpg'),
('Festival de la Vendimia de Pisco', 'Festival que celebra la produccion de pisco y vina en el desierto de Ica.', 'gastronomic', 3, 2024, 3, (SELECT id FROM distritos WHERE nombre = 'Ica'), -14.0677, -75.7282, 'https://visitaica.pe', 'Concursos de piscos, musica en vivo y tradiciones de la zona.', '/uploads/festivales/vendimia_pisco.jpg');
