-- Script para agregar columnas de imágenes adicionales a la tabla lugares
-- Ejecutar en SQL Server

-- Agregar columnas si no existen
IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'imagen_adicional_1')
BEGIN
    ALTER TABLE lugares ADD imagen_adicional_1 NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'imagen_adicional_2')
BEGIN
    ALTER TABLE lugares ADD imagen_adicional_2 NVARCHAR(500) NULL;
END

PRINT 'Columnas agregadas exitosamente';
