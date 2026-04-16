-- ============================================================
--  Stored Procedures for Reviews
-- ============================================================

-- sp_crear_resena_lugar
CREATE OR ALTER PROCEDURE sp_crear_resena_lugar
    @lugar_id INT,
    @usuario_id INT,
    @calificacion INT,
    @comentario NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON
    
    DECLARE @existente_id INT
    SELECT @existente_id = id FROM resenas_lugar 
    WHERE lugar_id = @lugar_id AND usuario_id = @usuario_id AND activo = 1
    
    IF @existente_id IS NOT NULL
    BEGIN
        UPDATE resenas_lugar 
        SET calificacion = @calificacion, comentario = @comentario
        WHERE id = @existente_id
        SELECT @existente_id AS id, 'actualizada' AS estado
    END
    ELSE
    BEGIN
        INSERT INTO resenas_lugar (lugar_id, usuario_id, calificacion, comentario, activo)
        VALUES (@lugar_id, @usuario_id, @calificacion, @comentario, 1)
        SELECT SCOPE_IDENTITY() AS id, 'creada' AS estado
    END
END
GO

-- sp_crear_resena_taller
CREATE OR ALTER PROCEDURE sp_crear_resena_taller
    @taller_id INT,
    @usuario_id INT,
    @calificacion INT,
    @comentario NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON
    
    DECLARE @existente_id INT
    SELECT @existente_id = id FROM resenas_taller 
    WHERE taller_id = @taller_id AND usuario_id = @usuario_id AND activo = 1
    
    IF @existente_id IS NOT NULL
    BEGIN
        UPDATE resenas_taller 
        SET calificacion = @calificacion, comentario = @comentario
        WHERE id = @existente_id
        SELECT @existente_id AS id, 'actualizada' AS estado
    END
    ELSE
    BEGIN
        INSERT INTO resenas_taller (taller_id, usuario_id, calificacion, comentario, activo)
        VALUES (@taller_id, @usuario_id, @calificacion, @comentario, 1)
        SELECT SCOPE_IDENTITY() AS id, 'creada' AS estado
    END
END
GO

-- sp_crear_resena_itinerario
CREATE OR ALTER PROCEDURE sp_crear_resena_itinerario
    @itinerario_id INT,
    @usuario_id INT,
    @calificacion INT,
    @comentario NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON
    
    DECLARE @existente_id INT
    SELECT @existente_id = id FROM resenas_itinerario 
    WHERE itinerario_id = @itinerario_id AND usuario_id = @usuario_id AND activo = 1
    
    IF @existente_id IS NOT NULL
    BEGIN
        UPDATE resenas_itinerario 
        SET calificacion = @calificacion, comentario = @comentario
        WHERE id = @existente_id
        SELECT @existente_id AS id, 'actualizada' AS estado
    END
    ELSE
    BEGIN
        INSERT INTO resenas_itinerario (itinerario_id, usuario_id, calificacion, comentario, activo)
        VALUES (@itinerario_id, @usuario_id, @calificacion, @comentario, 1)
        SELECT SCOPE_IDENTITY() AS id, 'creada' AS estado
    END
END
GO
