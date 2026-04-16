-- Script para agregar columnas de imágenes a la tabla sugerencias_lugar
-- Ejecutar en SQL Server

-- Agregar columnas si no existen
IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('sugerencias_lugar')) = Object_ID('sugerencias_lugar') AND name = 'imagen_1')
BEGIN
    ALTER TABLE sugerencias_lugar ADD imagen_1 NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('sugerencias_lugar')) = Object_ID('sugerencias_lugar') AND name = 'imagen_2')
BEGIN
    ALTER TABLE sugerencias_lugar ADD imagen_2 NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('sugerencias_lugar')) = Object_ID('sugerencias_lugar') AND name = 'imagen_3')
BEGIN
    ALTER TABLE sugerencias_lugar ADD imagen_3 NVARCHAR(500) NULL;
END

PRINT 'Columnas de imágenes agregadas exitosamente a sugerencias_lugar';
