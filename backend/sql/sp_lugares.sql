-- ============================================================
--  Stored Procedures for Lugares
-- ============================================================

-- SP: List lugares with filters, location, ratings, and categories
CREATE OR ALTER PROCEDURE sp_lugares_lista
    @q NVARCHAR(200) = NULL,
    @departamento_id INT = NULL,
    @categoria_id INT = NULL,
    @limite INT = 20
AS
BEGIN
    SET NOCOUNT ON

    SELECT DISTINCT TOP (@limite)
        l.id, l.nombre, l.imagen_portada,
        l.latitud, l.longitud,
        di.nombre AS distrito, pr.nombre AS provincia, dep.nombre AS departamento,
        di.id AS distrito_id, pr.id AS provincia_id, dep.id AS departamento_id,
        l.destacado, l.activo,
        r.stats_promedio AS calificacion_promedio,
        r.stats_total AS total_resenas
    FROM lugares l
    LEFT JOIN distritos  di  ON l.distrito_id    = di.id
    LEFT JOIN provincias pr  ON di.provincia_id  = pr.id
    LEFT JOIN departamentos dep ON pr.departamento_id = dep.id
    LEFT JOIN (
        SELECT lugar_id, 
               AVG(CAST(calificacion AS FLOAT)) AS stats_promedio,
               COUNT(*) AS stats_total
        FROM resenas_lugar WHERE activo = 1
        GROUP BY lugar_id
    ) r ON l.id = r.lugar_id
    WHERE l.activo = 1
        AND (ISNULL(@q, '') = '' OR l.nombre LIKE '%' + @q + '%')
        AND (@departamento_id IS NULL OR dep.id = @departamento_id)
    ORDER BY l.id DESC
END
GO

-- SP: Get single lugar with full details
CREATE OR ALTER PROCEDURE sp_lugares_obtener
    @id INT
AS
BEGIN
    SET NOCOUNT ON

    SELECT l.*, 
           di.nombre AS distrito, pr.nombre AS provincia, dep.nombre AS departamento,
           di.id AS distrito_id, pr.id AS provincia_id, dep.id AS departamento_id,
           r.stats_promedio AS calificacion_promedio,
           r.stats_total AS total_resenas
    FROM lugares l
    LEFT JOIN distritos  di  ON l.distrito_id    = di.id
    LEFT JOIN provincias pr  ON di.provincia_id  = pr.id
    LEFT JOIN departamentos dep ON pr.departamento_id = dep.id
    LEFT JOIN (
        SELECT lugar_id, 
               AVG(CAST(calificacion AS FLOAT)) AS stats_promedio,
               COUNT(*) AS stats_total
        FROM resenas_lugar WHERE activo = 1
        GROUP BY lugar_id
    ) r ON l.id = r.lugar_id
    WHERE l.id = @id

    SELECT c.id, c.nombre, c.color, c.icono
    FROM categorias c 
    JOIN lugar_categorias lc ON c.id = lc.categoria_id 
    WHERE lc.lugar_id = @id
END
GO
