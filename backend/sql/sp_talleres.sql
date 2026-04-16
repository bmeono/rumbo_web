-- ============================================================
--  Stored Procedures for Talleres
-- ============================================================

-- SP: List talleres with filters and ratings
CREATE OR ALTER PROCEDURE sp_talleres_lista
    @q NVARCHAR(200) = NULL,
    @limite INT = 20,
    @solo_validados BIT = 1
AS
BEGIN
    SELECT TOP (@limite)
        t.*,
        r.stats_promedio AS calificacion_promedio,
        r.stats_total AS total_resenas
    FROM vw_talleres t
    LEFT JOIN (
        SELECT taller_id, 
               AVG(CAST(calificacion AS FLOAT)) AS stats_promedio,
               COUNT(*) AS stats_total
        FROM resenas_taller WHERE activo = 1
        GROUP BY taller_id
    ) r ON t.id = r.taller_id
    WHERE (@solo_validados = 0 OR (t.activo = 1 AND t.validado = 1))
        AND (@q IS NULL OR t.nombre LIKE '%' + @q + '%')
    ORDER BY t.creado_en DESC
END
GO

-- SP: Get single taller with categories and ratings
CREATE OR ALTER PROCEDURE sp_talleres_obtener
    @id INT
AS
BEGIN
    SELECT t.*,
           r.stats_promedio AS calificacion_promedio,
           r.stats_total AS total_resenas
    FROM vw_talleres t
    LEFT JOIN (
        SELECT taller_id, 
               AVG(CAST(calificacion AS FLOAT)) AS stats_promedio,
               COUNT(*) AS stats_total
        FROM resenas_taller WHERE activo = 1
        GROUP BY taller_id
    ) r ON t.id = r.taller_id
    WHERE t.id = @id

    SELECT c.id, c.nombre, c.color, c.icono
    FROM categorias c 
    JOIN taller_categorias tc ON c.id = tc.categoria_id 
    WHERE tc.taller_id = @id
END
GO
