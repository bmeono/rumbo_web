-- ============================================================
--  SQL para crear la tabla y procedimientos de solicitudes_tour
-- ============================================================

-- Tabla de solicitudes de tour
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'solicitudes_tour') AND type in (N'U'))
BEGIN
    CREATE TABLE solicitudes_tour (
        id INT IDENTITY(1,1) PRIMARY KEY,
        tour_id INT NOT NULL,
        usuario_id INT NULL,
        nombre_cliente NVARCHAR(255) NOT NULL,
        email_cliente NVARCHAR(255) NOT NULL,
        telefono NVARCHAR(50) NOT NULL,
        cantidad_personas INT NOT NULL,
        fecha_preferida DATE NOT NULL,
        mensaje NVARCHAR(MAX),
        estado NVARCHAR(20) DEFAULT 'pendiente',
        notas_agencia NVARCHAR(MAX),
        creado_en DATETIME DEFAULT GETDATE(),
        actualizado_en DATETIME DEFAULT GETDATE()
    );
    PRINT 'Tabla solicitudes_tour creada';
END
ELSE
BEGIN
    PRINT 'Tabla solicitudes_tour ya existe';
END
GO

-- Stored Procedure para crear solicitud
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'sp_solicitudes_crear') AND type in (N'P'))
    DROP PROCEDURE sp_solicitudes_crear;
GO

CREATE PROCEDURE sp_solicitudes_crear
    @tour_id INT,
    @usuario_id INT = NULL,
    @nombre_cliente NVARCHAR(255),
    @email_cliente NVARCHAR(255) = NULL,
    @telefono NVARCHAR(50) = NULL,
    @cantidad_personas INT = 1,
    @fecha_preferida DATE = NULL,
    @mensaje NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @nuevo_id INT
    INSERT INTO solicitudes_tour (
        tour_id, usuario_id, nombre_cliente, email_cliente, 
        telefono, cantidad_personas, fecha_preferida, mensaje, estado
    ) VALUES (
        @tour_id, @usuario_id, @nombre_cliente, @email_cliente,
        @telefono, @cantidad_personas, @fecha_preferida, @mensaje, 'pendiente'
    )
    
    SET @nuevo_id = SCOPE_IDENTITY()
    SELECT @nuevo_id AS id
END
GO

-- Stored Procedure para listar solicitudes por tour
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'sp_solicitudes_por_tour') AND type in (N'P'))
    DROP PROCEDURE sp_solicitudes_por_tour;
GO

CREATE PROCEDURE sp_solicitudes_por_tour
    @tour_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM solicitudes_tour WHERE tour_id = @tour_id ORDER BY creado_en DESC;
END
GO

-- Stored Procedure para listar solicitudes por agencia
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'sp_solicitudes_por_agencia') AND type in (N'P'))
    DROP PROCEDURE sp_solicitudes_por_agencia;
GO

CREATE PROCEDURE sp_solicitudes_por_agencia
    @agencia_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT s.*, t.titulo AS tour_titulo, t.foto_principal
    FROM solicitudes_tour s
    JOIN tours_agencia t ON s.tour_id = t.id
    WHERE t.agencia_id = @agencia_id
    ORDER BY s.creado_en DESC;
END
GO

-- Stored Procedure para actualizar estado
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'sp_solicitudes_actualizar_estado') AND type in (N'P'))
    DROP PROCEDURE sp_solicitudes_actualizar_estado;
GO

CREATE PROCEDURE sp_solicitudes_actualizar_estado
    @id INT,
    @estado NVARCHAR(20),
    @notas_agencia NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE solicitudes_tour 
    SET estado = @estado, 
        notas_agencia = @notas_agencia, 
        actualizado_en = GETDATE()
    WHERE id = @id;
END
GO

PRINT 'Stored procedures de solicitudes_tour creados exitosamente';