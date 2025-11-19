-- Base de datos: tipo_cambio.db
-- Sistema de Consulta de Tipo de Cambio - Banco de Guatemala
-- Fecha de exportacion: 2025-11-18

-- Estructura de la tabla principal
CREATE TABLE IF NOT EXISTS consultas_tipo_cambio (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha_consulta DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_tipo_cambio DATE,
    tipo_cambio DECIMAL(10, 4),
    origen_api TEXT
);

-- Datos de ejemplo (5 consultas)
-- Nota: Estos datos se generaran automaticamente al usar la aplicacion
-- Los siguientes INSERT son solo para referencia de la estructura

INSERT INTO consultas_tipo_cambio (fecha_consulta, fecha_tipo_cambio, tipo_cambio, origen_api) 
VALUES ('2025-11-18 09:15:00', '2025-11-18', 7.7500, 'TipoCambioDia');

INSERT INTO consultas_tipo_cambio (fecha_consulta, fecha_tipo_cambio, tipo_cambio, origen_api) 
VALUES ('2025-11-18 10:30:00', '2025-11-18', 7.7500, 'TipoCambioDia');

INSERT INTO consultas_tipo_cambio (fecha_consulta, fecha_tipo_cambio, tipo_cambio, origen_api) 
VALUES ('2025-11-18 11:45:00', '2025-11-18', 7.7500, 'TipoCambioDia');

INSERT INTO consultas_tipo_cambio (fecha_consulta, fecha_tipo_cambio, tipo_cambio, origen_api) 
VALUES ('2025-11-18 14:20:00', '2025-11-18', 7.7500, 'TipoCambioDia');

INSERT INTO consultas_tipo_cambio (fecha_consulta, fecha_tipo_cambio, tipo_cambio, origen_api) 
VALUES ('2025-11-18 16:10:00', '2025-11-18', 7.7500, 'TipoCambioDia');

-- Consultas utiles para verificacion

-- Ver todos los registros
SELECT * FROM consultas_tipo_cambio ORDER BY fecha_consulta DESC;

-- Contar total de consultas
SELECT COUNT(*) as total_consultas FROM consultas_tipo_cambio;

-- Ver consultas de hoy
SELECT * FROM consultas_tipo_cambio 
WHERE DATE(fecha_consulta) = DATE('now') 
ORDER BY fecha_consulta DESC;

-- Promedio de tipo de cambio
SELECT AVG(tipo_cambio) as promedio_tipo_cambio FROM consultas_tipo_cambio;

-- Ultimo tipo de cambio registrado
SELECT * FROM consultas_tipo_cambio 
ORDER BY fecha_consulta DESC 
LIMIT 1;
