-- ============================================================
--  Stored Procedure for unified search (name, description, location)
-- ============================================================

CREATE OR ALTER PROCEDURE sp_buscar
    @q NVARCHAR(200),
    @limite INT = 20
AS
BEGIN
    SET NOCOUNT ON

    -- Buscar LUGARES por nombre, descripcion o ubicacion
    SELECT DISTINCT TOP (@limite) 
        'lugar' AS tipo,
        l.id,
        l.nombre,
        l.imagen_portada,
        l.descripcion,
        di.nombre AS ubicacion,
        r.promedio AS calificacion,
        r.total_resenas
    FROM lugares l
    LEFT JOIN distritos di ON l.distrito_id = di.id
    LEFT JOIN provincias pr ON di.provincia_id = pr.id
    LEFT JOIN departamentos dep ON pr.departamento_id = dep.id
    LEFT JOIN (
        SELECT lugar_id, AVG(CAST(calificacion AS FLOAT)) AS promedio, COUNT(*) AS total_resenas
        FROM resenas_lugar WHERE activo = 1 GROUP BY lugar_id
    ) r ON l.id = r.lugar_id
    WHERE l.activo = 1 
        AND (
            l.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR l.descripcion COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR di.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR pr.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR dep.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
        )

    UNION ALL

    -- Buscar TALLERES por nombre, descripcion o ubicacion
    SELECT DISTINCT TOP (@limite)
        'taller' AS tipo,
        t.id,
        t.nombre,
        t.imagen_portada,
        t.descripcion,
        t.lugar_nombre AS ubicacion,
        r.promedio AS calificacion,
        r.total_resenas
    FROM talleres t
    LEFT JOIN distritos di ON t.distrito_id = di.id
    LEFT JOIN (
        SELECT taller_id, AVG(CAST(calificacion AS FLOAT)) AS promedio, COUNT(*) AS total_resenas
        FROM resenas_taller WHERE activo = 1 GROUP BY taller_id
    ) r ON t.id = r.taller_id
    WHERE t.activo = 1 AND t.validado = 1 
        AND (
            t.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR t.descripcion COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR t.lugar_nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR di.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
        )

    UNION ALL

    -- Buscar ITINERARIOS por titulo, descripcion o si contiene lugares/talleres con esa ubicacion
    SELECT DISTINCT TOP (@limite)
        'itinerario' AS tipo,
        i.id,
        i.titulo AS nombre,
        i.imagen_portada,
        i.descripcion,
        u.nombre AS ubicacion,
        r.promedio AS calificacion,
        r.total_resenas
    FROM itinerarios i
    LEFT JOIN usuarios u ON i.usuario_id = u.id
    LEFT JOIN (
        SELECT itinerario_id, AVG(CAST(calificacion AS FLOAT)) AS promedio, COUNT(*) AS total_resenas
        FROM resenas_itinerario WHERE activo = 1 GROUP BY itinerario_id
    ) r ON i.id = r.itinerario_id
    WHERE i.activo = 1 
        AND (
            i.titulo COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR i.descripcion COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR EXISTS (
                SELECT 1 FROM paradas p
                JOIN lugares l ON p.lugar_id = l.id
                JOIN distritos d ON l.distrito_id = d.id
                JOIN provincias pr ON d.provincia_id = pr.id
                JOIN departamentos dep ON pr.departamento_id = dep.id
                WHERE p.itinerario_id = i.id
                AND (
                    l.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
                    OR d.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
                    OR pr.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
                    OR dep.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
                )
            )
            OR EXISTS (
                SELECT 1 FROM paradas p
                JOIN talleres t ON p.taller_id = t.id
                WHERE p.itinerario_id = i.id
                AND (
                    t.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
                    OR t.lugar_nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
                )
            )
        )
    UNION ALL

    -- Buscar FESTIVALES por nombre, descripcion o ubicacion
    SELECT DISTINCT TOP (@limite)
        'festival' AS tipo,
        f.id,
        f.nombre,
        f.foto_principal AS imagen_portada,
        f.descripcion,
        di.nombre AS ubicacion,
        NULL AS calificacion,
        0 AS total_resenas
    FROM festivales f
    LEFT JOIN distritos di ON f.distrito_id = di.id
    LEFT JOIN provincias pr ON di.provincia_id = pr.id
    LEFT JOIN departamentos dep ON pr.departamento_id = dep.id
    WHERE f.activo = 1
        AND (
            f.nombre COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR f.descripcion COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR ISNULL(di.nombre, '') COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR ISNULL(pr.nombre, '') COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
            OR ISNULL(dep.nombre, '') COLLATE Latin1_General_CI_AI LIKE '%' + @q + '%'
        )
END
GO
