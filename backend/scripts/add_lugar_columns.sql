-- Agregar columnas a la tabla lugares
-- Ejecutar en SQL Server Management Studio

-- Horario de atención
IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'horario')
BEGIN
    ALTER TABLE lugares ADD horario NVARCHAR(200) NULL;
END

-- Teléfono de contacto
IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'telefono')
BEGIN
    ALTER TABLE lugares ADD telefono NVARCHAR(50) NULL;
END

-- Sitio web
IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'sitio_web')
BEGIN
    ALTER TABLE lugares ADD sitio_web NVARCHAR(500) NULL;
END

-- Precio aproximado
IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'precio_aprox')
BEGIN
    ALTER TABLE lugares ADD precio_aprox NVARCHAR(100) NULL;
END

-- Agregar columnas de imágenes adicionales si no existen
IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'imagen_adicional_1')
BEGIN
    ALTER TABLE lugares ADD imagen_adicional_1 NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE Object_ID(Object_ID('lugares')) = Object_ID('lugares') AND name = 'imagen_adicional_2')
BEGIN
    ALTER TABLE lugares ADD imagen_adicional_2 NVARCHAR(500) NULL;
END

PRINT 'Columnas agregadas exitosamente';
