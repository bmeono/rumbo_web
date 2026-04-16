-- ============================================================
--  Tabla de Tours de Agencia
-- ============================================================

-- Tabla principal de tours
CREATE TABLE tours_agencia (
    id INT IDENTITY(1,1) PRIMARY KEY,
    agencia_id INT NOT NULL,
    titulo NVARCHAR(255) NOT NULL,
    descripcion NVARCHAR(MAX),
    descripcion_corta NVARCHAR(500),
    
    -- Lugares incluidos (JSON array con IDs de lugares)
    lugares_incluidos NVARCHAR(MAX),
    
    -- Duración
    duracion_dias INT DEFAULT 1,
    duracion_horas INT,
    
    -- Capacidad y vehículo
    personas_minimas INT DEFAULT 1,
    personas_maximas INT DEFAULT 15,
    tipo_vehiculo NVARCHAR(50),  -- auto, minivan, combi, bus
    
    -- Modalidad del tour
    modalidad NVARCHAR(20) DEFAULT 'libre',  -- 'minimo' o 'libre'
    minimo_participantes INT DEFAULT 0,  -- Solo aplica si modalidad = 'minimo'
    
    -- Precios
    precio_unitario DECIMAL(10, 2),
    precio_grupo DECIMAL(10, 2),
    moneda NVARCHAR(10) DEFAULT 'PEN',
    
    -- Servicios incluidos (JSON array)
    servicios_incluidos NVARCHAR(MAX),
    
    -- No incluye (JSON array o texto)
    servicios_no_incluidos NVARCHAR(MAX),
    
    -- Fotos (JSON array con URLs)
    foto_principal NVARCHAR(500),
    foto_adicional_1 NVARCHAR(500),
    foto_adicional_2 NVARCHAR(500),
    
    -- Ubicación de inicio/encuentro
    punto_encuentro NVARCHAR(500),
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    
    -- Estado y validación
    activo BIT DEFAULT 1,
    validado BIT DEFAULT 0,
    destacado BIT DEFAULT 0,
    cerrado BIT DEFAULT 0,  -- 0 = abierto, 1 = cerrado por la agencia
    
    -- Horarios de salida
    hora_salida NVARCHAR(50),
    frecuencia NVARCHAR(100),  -- diario, semanal, etc.
    
    -- Notas adicionales
    observaciones NVARCHAR(MAX),
    terminos_condiciones NVARCHAR(MAX),
    
    -- Metadatos
    creado_en DATETIME DEFAULT GETDATE(),
    actualizado_en DATETIME DEFAULT GETDATE()
);

ALTER TABLE tours_agencia ADD CONSTRAINT FK_tours_agencia_usuarios 
    FOREIGN KEY (agencia_id) REFERENCES usuarios(id);

-- Tabla de solicitudes de tour
CREATE TABLE solicitudes_tour (
    id INT IDENTITY(1,1) PRIMARY KEY,
    tour_id INT NOT NULL,
    usuario_id INT,
    nombre_cliente NVARCHAR(255) NOT NULL,
    email_cliente NVARCHAR(255) NOT NULL,
    telefono NVARCHAR(50),
    cantidad_personas INT NOT NULL DEFAULT 1,
    fecha_preferida DATE,
    mensaje NVARCHAR(MAX),
    estado NVARCHAR(50) DEFAULT 'pendiente',  -- pendiente, confirmado, cancelado, completado
    notas_agencia NVARCHAR(MAX),
    creado_en DATETIME DEFAULT GETDATE(),
    actualizado_en DATETIME DEFAULT GETDATE()
);

ALTER TABLE solicitudes_tour ADD CONSTRAINT FK_solicitudes_tour_tours 
    FOREIGN KEY (tour_id) REFERENCES tours_agencia(id);

ALTER TABLE solicitudes_tour ADD CONSTRAINT FK_solicitudes_tour_usuarios 
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id);

-- Tabla de categorías de tour
CREATE TABLE categorias_tour (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(500),
    icono NVARCHAR(50),
    activo BIT DEFAULT 1
);

-- Insertar categorías básicas
INSERT INTO categorias_tour (nombre, descripcion, icono) VALUES
('Aventura', 'Tours de aventura y emociones', '🏔️'),
('Cultural', 'Experiencias culturales e históricas', '🏛️'),
('Gastronómico', 'Rutas gastronómicas y culinarias', '🍽️'),
('Naturaleza', 'Turismo ecológico y naturaleza', '🌿'),
('Ciudad', 'Recorridos urbanos y ciudades', '🏙️'),
('Religioso', 'Peregrinaciones y turismo religioso', '⛪');

-- Relación tour-categoría
CREATE TABLE tours_categorias (
    tour_id INT NOT NULL,
    categoria_id INT NOT NULL,
    PRIMARY KEY (tour_id, categoria_id)
);

ALTER TABLE tours_categorias ADD CONSTRAINT FK_tours_categorias_tours 
    FOREIGN KEY (tour_id) REFERENCES tours_agencia(id) ON DELETE CASCADE;

ALTER TABLE tours_categorias ADD CONSTRAINT FK_tours_categorias_cat 
    FOREIGN KEY (categoria_id) REFERENCES categorias_tour(id);

GO

-- Vista para tours activos
CREATE OR ALTER VIEW vw_tours_agencia AS
SELECT 
    t.id, t.titulo, t.descripcion, t.descripcion_corta, t.lugares_incluidos,
    t.duracion_dias, t.duracion_horas, t.personas_minimas, t.personas_maximas,
    t.tipo_vehiculo, t.modalidad, t.minimo_participantes, t.cerrado,
    t.precio_unitario, t.precio_grupo, t.moneda,
    t.servicios_incluidos, t.servicios_no_incluidos,
    t.foto_principal, t.foto_adicional_1, t.foto_adicional_2,
    t.punto_encuentro, t.latitud, t.longitud,
    t.activo, t.validado, t.destacado,
    t.hora_salida, t.frecuencia, t.observaciones, t.terminos_condiciones,
    t.creado_en, t.actualizado_en,
    t.agencia_id,
    u.nombre AS agencia_nombre,
    u.email AS agencia_email,
    u.nombre_empresa,
    u.telefono AS agencia_telefono,
    u.ruc,
    u.direccion AS agencia_direccion,
    u.sitio_web AS agencia_web,
    d.nombre AS departamento,
    pr.nombre AS provincia,
    di.nombre AS distrito,
    (SELECT ISNULL(SUM(cantidad_personas), 0) FROM solicitudes_tour s WHERE s.tour_id = t.id AND s.estado IN ('pendiente', 'confirmado')) AS participantes_actuales
FROM tours_agencia t
JOIN usuarios u ON t.agencia_id = u.id
LEFT JOIN distritos di ON u.distrito_id = di.id
LEFT JOIN provincias pr ON di.provincia_id = pr.id
LEFT JOIN departamentos dep ON pr.departamento_id = dep.id
LEFT JOIN dbo.departamentos d ON dep.id = d.id
WHERE t.activo = 1;

GO

-- Vista para solicitudes
CREATE OR ALTER VIEW vw_solicitudes_tour AS
SELECT 
    s.id, s.tour_id, s.usuario_id, s.nombre_cliente, s.email_cliente,
    s.telefono, s.cantidad_personas, s.fecha_preferida, s.mensaje,
    s.estado, s.notas_agencia, s.creado_en, s.actualizado_en,
    t.titulo AS tour_titulo,
    t.precio_unitario,
    t.foto_principal,
    u.nombre AS usuario_nombre,
    u.email AS usuario_email
FROM solicitudes_tour s
JOIN tours_agencia t ON s.tour_id = t.id
LEFT JOIN usuarios u ON s.usuario_id = u.id;
GO
