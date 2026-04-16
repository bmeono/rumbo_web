-- ============================================================
--  Agregar campos para autenticación con Google OAuth
--  Ejecutar en SQL Server
-- ============================================================

-- Agregar columnas para Google OAuth
ALTER TABLE usuarios ADD google_id NVARCHAR(255) NULL;
ALTER TABLE usuarios ADD google_email NVARCHAR(200) NULL;
ALTER TABLE usuarios ADD metodo_registro NVARCHAR(20) DEFAULT 'email' NOT NULL;  -- 'email', 'google', 'facebook'
ALTER TABLE usuarios ADD ultimo_login DATETIME2 NULL;
ALTER TABLE usuarios ADD verificado BIT DEFAULT 0;
ALTER TABLE usuarios ADD token_verificacion NVARCHAR(255) NULL;
ALTER TABLE usuarios ADD fecha_expiracion_token DATETIME2 NULL;

-- Crear índice único para google_id
CREATE UNIQUE INDEX IX_usuarios_google_id ON usuarios(google_id) WHERE google_id IS NOT NULL;

-- Crear índice único para google_email
CREATE UNIQUE INDEX IX_usuarios_google_email ON usuarios(google_email) WHERE google_email IS NOT NULL;

-- Agregar columnas de seguimiento
ALTER TABLE usuarios ADD ultimo_acceso DATETIME2 NULL;
ALTER TABLE usuarios ADD ip_registro NVARCHAR(50) NULL;
ALTER TABLE usuarios ADD dispositivo NVARCHAR(100) NULL;

PRINT 'Campos de autenticación agregados correctamente';
GO
