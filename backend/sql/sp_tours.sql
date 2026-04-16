-- ============================================================
--  Stored Procedures para Tours de Agencia
-- ============================================================

-- Listar tours (público o por agencia)
CREATE OR ALTER PROCEDURE sp_tours_listar
    @agencia_id INT = NULL,
    @validado BIT = NULL,
    @limite INT = 50
AS
BEGIN
    SET NOCOUNT ON
    
    IF @agencia_id IS NOT NULL
    BEGIN
        -- Tours de una agencia específica (incluye pendientes de validación)
        SELECT * FROM vw_tours_agencia 
        WHERE agencia_id = @agencia_id
        ORDER BY creado_en DESC
    END
    ELSE IF @validado IS NOT NULL
    BEGIN
        -- Tours filtrados por validación
        SELECT * FROM vw_tours_agencia 
        WHERE validado = @validado
        ORDER BY destacado DESC, creado_en DESC
    END
    ELSE
    BEGIN
        -- Tours públicos (validados)
        SELECT * FROM vw_tours_agencia 
        WHERE validado = 1
        ORDER BY destacado DESC, creado_en DESC
    END
END
GO

-- Obtener tour por ID
CREATE OR ALTER PROCEDURE sp_tours_obtener
    @id INT
AS
BEGIN
    SET NOCOUNT ON
    SELECT * FROM vw_tours_agencia WHERE id = @id
END
GO

-- Crear tour
CREATE OR ALTER PROCEDURE sp_tours_crear
    @agencia_id INT,
    @titulo NVARCHAR(255),
    @descripcion NVARCHAR(MAX) = NULL,
    @descripcion_corta NVARCHAR(500) = NULL,
    @lugares_incluidos NVARCHAR(MAX) = NULL,
    @duracion_dias INT = 1,
    @duracion_horas INT = NULL,
    @personas_minimas INT = 1,
    @personas_maximas INT = 15,
    @tipo_vehiculo NVARCHAR(50) = NULL,
    @modalidad NVARCHAR(20) = 'libre',
    @minimo_participantes INT = 0,
    @precio_unitario DECIMAL(10, 2) = NULL,
    @precio_grupo DECIMAL(10, 2) = NULL,
    @moneda NVARCHAR(10) = 'PEN',
    @servicios_incluidos NVARCHAR(MAX) = NULL,
    @servicios_no_incluidos NVARCHAR(MAX) = NULL,
    @foto_principal NVARCHAR(500) = NULL,
    @foto_adicional_1 NVARCHAR(500) = NULL,
    @foto_adicional_2 NVARCHAR(500) = NULL,
    @punto_encuentro NVARCHAR(500) = NULL,
    @latitud DECIMAL(10, 8) = NULL,
    @longitud DECIMAL(11, 8) = NULL,
    @hora_salida NVARCHAR(50) = NULL,
    @frecuencia NVARCHAR(100) = NULL,
    @observaciones NVARCHAR(MAX) = NULL,
    @terminos_condiciones NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON
    
    DECLARE @nuevo_id INT
    INSERT INTO tours_agencia (
        agencia_id, titulo, descripcion, descripcion_corta, lugares_incluidos,
        duracion_dias, duracion_horas, personas_minimas, personas_maximas, tipo_vehiculo,
        modalidad, minimo_participantes,
        precio_unitario, precio_grupo, moneda, servicios_incluidos, servicios_no_incluidos,
        foto_principal, foto_adicional_1, foto_adicional_2,
        punto_encuentro, latitud, longitud, hora_salida, frecuencia,
        observaciones, terminos_condiciones
    ) VALUES (
        @agencia_id, @titulo, @descripcion, @descripcion_corta, @lugares_incluidos,
        @duracion_dias, @duracion_horas, @personas_minimas, @personas_maximas, @tipo_vehiculo,
        @modalidad, @minimo_participantes,
        @precio_unitario, @precio_grupo, @moneda, @servicios_incluidos, @servicios_no_incluidos,
        @foto_principal, @foto_adicional_1, @foto_adicional_2,
        @punto_encuentro, @latitud, @longitud, @hora_salida, @frecuencia,
        @observaciones, @terminos_condiciones
    )
    
    SET @nuevo_id = SCOPE_IDENTITY()
    SELECT @nuevo_id AS id
END
GO

-- Actualizar tour
CREATE OR ALTER PROCEDURE sp_tours_actualizar
    @id INT,
    @titulo NVARCHAR(255),
    @descripcion NVARCHAR(MAX) = NULL,
    @descripcion_corta NVARCHAR(500) = NULL,
    @lugares_incluidos NVARCHAR(MAX) = NULL,
    @duracion_dias INT = 1,
    @duracion_horas INT = NULL,
    @personas_minimas INT = 1,
    @personas_maximas INT = 15,
    @tipo_vehiculo NVARCHAR(50) = NULL,
    @modalidad NVARCHAR(20) = 'libre',
    @minimo_participantes INT = 0,
    @precio_unitario DECIMAL(10, 2) = NULL,
    @precio_grupo DECIMAL(10, 2) = NULL,
    @moneda NVARCHAR(10) = 'PEN',
    @servicios_incluidos NVARCHAR(MAX) = NULL,
    @servicios_no_incluidos NVARCHAR(MAX) = NULL,
    @foto_principal NVARCHAR(500) = NULL,
    @foto_adicional_1 NVARCHAR(500) = NULL,
    @foto_adicional_2 NVARCHAR(500) = NULL,
    @punto_encuentro NVARCHAR(500) = NULL,
    @latitud DECIMAL(10, 8) = NULL,
    @longitud DECIMAL(11, 8) = NULL,
    @hora_salida NVARCHAR(50) = NULL,
    @frecuencia NVARCHAR(100) = NULL,
    @observaciones NVARCHAR(MAX) = NULL,
    @terminos_condiciones NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON
    
    UPDATE tours_agencia SET
        titulo = @titulo,
        descripcion = @descripcion,
        descripcion_corta = @descripcion_corta,
        lugares_incluidos = @lugares_incluidos,
        duracion_dias = @duracion_dias,
        duracion_horas = @duracion_horas,
        personas_minimas = @personas_minimas,
        personas_maximas = @personas_maximas,
        tipo_vehiculo = @tipo_vehiculo,
        modalidad = @modalidad,
        minimo_participantes = @minimo_participantes,
        precio_unitario = @precio_unitario,
        precio_grupo = @precio_grupo,
        moneda = @moneda,
        servicios_incluidos = @servicios_incluidos,
        servicios_no_incluidos = @servicios_no_incluidos,
        foto_principal = @foto_principal,
        foto_adicional_1 = @foto_adicional_1,
        foto_adicional_2 = @foto_adicional_2,
        punto_encuentro = @punto_encuentro,
        latitud = @latitud,
        longitud = @longitud,
        hora_salida = @hora_salida,
        frecuencia = @frecuencia,
        observaciones = @observaciones,
        terminos_condiciones = @terminos_condiciones,
        actualizado_en = GETDATE()
    WHERE id = @id
END
GO

-- Cerrar tour
CREATE OR ALTER PROCEDURE sp_tours_cerrar
    @id INT
AS
BEGIN
    SET NOCOUNT ON
    UPDATE tours_agencia SET cerrado = 1, actualizado_en = GETDATE() WHERE id = @id
END
GO

-- Reabrir tour
CREATE OR ALTER PROCEDURE sp_tours_reabrir
    @id INT
AS
BEGIN
    SET NOCOUNT ON
    UPDATE tours_agencia SET cerrado = 0, actualizado_en = GETDATE() WHERE id = @id
END
GO

-- Eliminar tour (soft delete)
CREATE OR ALTER PROCEDURE sp_tours_eliminar
    @id INT
AS
BEGIN
    SET NOCOUNT ON
    UPDATE tours_agencia SET activo = 0 WHERE id = @id
END
GO

-- Solicitar tour
CREATE OR ALTER PROCEDURE sp_solicitudes_crear
    @tour_id INT,
    @usuario_id INT = NULL,
    @nombre_cliente NVARCHAR(255),
    @email_cliente NVARCHAR(255),
    @telefono NVARCHAR(50) = NULL,
    @cantidad_personas INT = 1,
    @fecha_preferida DATE = NULL,
    @mensaje NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON
    
    DECLARE @nuevo_id INT
    INSERT INTO solicitudes_tour (
        tour_id, usuario_id, nombre_cliente, email_cliente, telefono,
        cantidad_personas, fecha_preferida, mensaje
    ) VALUES (
        @tour_id, @usuario_id, @nombre_cliente, @email_cliente, @telefono,
        @cantidad_personas, @fecha_preferida, @mensaje
    )
    
    SET @nuevo_id = SCOPE_IDENTITY()
    SELECT @nuevo_id AS id
END
GO

-- Listar solicitudes por tour
CREATE OR ALTER PROCEDURE sp_solicitudes_por_tour
    @tour_id INT
AS
BEGIN
    SET NOCOUNT ON
    SELECT * FROM vw_solicitudes_tour 
    WHERE tour_id = @tour_id
    ORDER BY creado_en DESC
END
GO

-- Listar solicitudes por agencia
CREATE OR ALTER PROCEDURE sp_solicitudes_por_agencia
    @agencia_id INT
AS
BEGIN
    SET NOCOUNT ON
    SELECT s.*, t.titulo AS tour_titulo, t.foto_principal
    FROM solicitudes_tour s
    JOIN tours_agencia t ON s.tour_id = t.id
    WHERE t.agencia_id = @agencia_id
    ORDER BY s.creado_en DESC
END
GO

-- Actualizar estado de solicitud
CREATE OR ALTER PROCEDURE sp_solicitudes_actualizar_estado
    @id INT,
    @estado NVARCHAR(50),
    @notas_agencia NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON
    UPDATE solicitudes_tour SET
        estado = @estado,
        notas_agencia = @notas_agencia,
        actualizado_en = GETDATE()
    WHERE id = @id
END
GO

-- Buscar tours
CREATE OR ALTER PROCEDURE sp_tours_buscar
    @q NVARCHAR(200),
    @limite INT = 20
AS
BEGIN
    SET NOCOUNT ON
    
    SELECT TOP (@limite) 
        t.id, t.titulo, t.descripcion_corta, t.foto_principal,
        t.precio_unitario, t.moneda, t.duracion_dias,
        t.personas_minimas, t.personas_maximas, t.tipo_vehiculo,
        t.agencia_nombre, t.nombre_empresa
    FROM vw_tours_agencia t
    WHERE t.validado = 1
        AND (
            t.titulo COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR t.descripcion COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR t.nombre_empresa COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR t.agencia_nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
        )
    ORDER BY t.destacado DESC, t.creado_en DESC
END
GO
