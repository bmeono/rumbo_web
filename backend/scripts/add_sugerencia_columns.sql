-- Script para agregar columnas a la tabla sugerencias_lugar
-- Ejecutar en SQL Server

-- Agregar columnas de imágenes si no existen
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('sugerencias_lugar') AND name = 'imagen_1')
BEGIN
    ALTER TABLE sugerencias_lugar ADD imagen_1 NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('sugerencias_lugar') AND name = 'imagen_2')
BEGIN
    ALTER TABLE sugerencias_lugar ADD imagen_2 NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('sugerencias_lugar') AND name = 'imagen_3')
BEGIN
    ALTER TABLE sugerencias_lugar ADD imagen_3 NVARCHAR(500) NULL;
END

-- Agregar columna de categoría
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('sugerencias_lugar') AND name = 'categoria_id')
BEGIN
    ALTER TABLE sugerencias_lugar ADD categoria_id INT NULL;
END

PRINT 'Columnas agregadas exitosamente a sugerencias_lugar';