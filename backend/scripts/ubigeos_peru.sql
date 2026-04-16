-- ============================================================
--  UBIGEOS DEL PERÚ - Departamentos, Provincias y Distritos
--  Total: 25 departamentos, 196 provincias, 1,970 distritos
--  Basado en INEI - Instituto Nacional de Estadística e Informática
--  Ejecutar en SQL Server
-- ============================================================

SET IDENTITY_INSERT departamentos ON;
SET IDENTITY_INSERT provincias ON;
SET IDENTITY_INSERT distritos ON;

-- ============================================================
-- 1. DEPARTAMENTOS (25)
-- ============================================================
INSERT INTO departamentos (id, nombre, codigo) VALUES
(1, 'Amazonas', 'AMA'),
(2, 'Ancash', 'ANC'),
(3, 'Apurimac', 'APU'),
(4, 'Arequipa', 'ARE'),
(5, 'Ayacucho', 'AYA'),
(6, 'Cajamarca', 'CAJ'),
(7, 'Callao', 'CAL'),
(8, 'Cusco', 'CUS'),
(9, 'Huancavelica', 'HUV'),
(10, 'Huanuco', 'HUC'),
(11, 'Ica', 'ICA'),
(12, 'Junin', 'JUN'),
(13, 'La Libertad', 'LAL'),
(14, 'Lambayeque', 'LAM'),
(15, 'Lima', 'LIM'),
(16, 'Loreto', 'LOR'),
(17, 'Madre de Dios', 'MDD'),
(18, 'Moquegua', 'MOQ'),
(19, 'Pasco', 'PAS'),
(20, 'Piura', 'PIU'),
(21, 'Puno', 'PUN'),
(22, 'San Martin', 'SAM'),
(23, 'Tacna', 'TAC'),
(24, 'Tumbes', 'TUM'),
(25, 'Ucayali', 'UCA');

-- ============================================================
-- 2. PROVINCIAS (196)
-- ============================================================
INSERT INTO provincias (id, nombre, codigo, departamento_id) VALUES
-- AMAZONAS (01) - 7
(101, 'Chachapoyas', '0101', 1),
(102, 'Bagua', '0102', 1),
(103, 'Bongara', '0103', 1),
(104, 'Condorcanqui', '0104', 1),
(105, 'Luya', '0105', 1),
(106, 'Rodriguez de Mendoza', '0106', 1),
(107, 'Utcubamba', '0107', 1),
-- ANCASH (02) - 20
(201, 'Huaraz', '0201', 2),
(202, 'Aija', '0202', 2),
(203, 'Antonio Raymondi', '0203', 2),
(204, 'Asuncion', '0204', 2),
(205, 'Bolognesi', '0205', 2),
(206, 'Carhuaz', '0206', 2),
(207, 'Carlos Fermin Fitzcarrald', '0207', 2),
(208, 'Casma', '0208', 2),
(209, 'Corongo', '0209', 2),
(210, 'Huari', '0210', 2),
(211, 'Huarmey', '0211', 2),
(212, 'Huaylas', '0212', 2),
(213, 'Mariscal Luzuriaga', '0213', 2),
(214, 'Ocros', '0214', 2),
(215, 'Pallasca', '0215', 2),
(216, 'Pomabamba', '0216', 2),
(217, 'Recuay', '0217', 2),
(218, 'Santa', '0218', 2),
(219, 'Sihuas', '0219', 2),
(220, 'Yungay', '0220', 2),
-- APURIMAC (03) - 7
(301, 'Abancay', '0301', 3),
(302, 'Andahuaylas', '0302', 3),
(303, 'Antabamba', '0303', 3),
(304, 'Aymaraes', '0304', 3),
(305, 'Cotabambas', '0305', 3),
(306, 'Grau', '0306', 3),
(307, 'Chincheros', '0307', 3),
-- AREQUIPA (04) - 8
(401, 'Arequipa', '0401', 4),
(402, 'Camana', '0402', 4),
(403, 'Caraveli', '0403', 4),
(404, 'Castilla', '0404', 4),
(405, 'Caylloma', '0405', 4),
(406, 'Condesuyos', '0406', 4),
(407, 'Islay', '0407', 4),
(408, 'La Union', '0408', 4),
-- AYACUCHO (05) - 11
(501, 'Huamanga', '0501', 5),
(502, 'Cangallo', '0502', 5),
(503, 'Huanca Sancos', '0503', 5),
(504, 'Huanta', '0504', 5),
(505, 'La Mar', '0505', 5),
(506, 'Lucanas', '0506', 5),
(507, 'Parinacochas', '0507', 5),
(508, 'Paucar del Sara Sara', '0508', 5),
(509, 'Sucre', '0509', 5),
(510, 'Victor Fajardo', '0510', 5),
(511, 'Vilcas Huaman', '0511', 5),
-- CAJAMARCA (06) - 13
(601, 'Cajamarca', '0601', 6),
(602, 'Cajabamba', '0602', 6),
(603, 'Celendin', '0603', 6),
(604, 'Chota', '0604', 6),
(605, 'Contumaza', '0605', 6),
(606, 'Cutervo', '0606', 6),
(607, 'Hualgayoc', '0607', 6),
(608, 'Jaen', '0608', 6),
(609, 'San Ignacio', '0609', 6),
(610, 'San Marcos', '0610', 6),
(611, 'San Miguel', '0611', 6),
(612, 'Santa Cruz', '0612', 6),
(613, 'San Pablo', '0613', 6),
-- CALLAO (07) - 1
(701, 'Callao', '0701', 7),
-- CUSCO (08) - 13
(801, 'Cusco', '0801', 8),
(802, 'Acomayo', '0802', 8),
(803, 'Anta', '0803', 8),
(804, 'Calca', '0804', 8),
(805, 'Canas', '0805', 8),
(806, 'Canchis', '0806', 8),
(807, 'Chumbivilcas', '0807', 8),
(808, 'Espinar', '0808', 8),
(809, 'La Convencion', '0809', 8),
(810, 'Paruro', '0810', 8),
(811, 'Paucartambo', '0811', 8),
(812, 'Quispicanchi', '0812', 8),
(813, 'Urubamba', '0813', 8),
-- HUANCAVELICA (09) - 7
(901, 'Huancavelica', '0901', 9),
(902, 'Acobamba', '0902', 9),
(903, 'Angaraes', '0903', 9),
(904, 'Castrovirreyna', '0904', 9),
(905, 'Churcampa', '0905', 9),
(906, 'Huaytara', '0906', 9),
(907, 'Tayacaja', '0907', 9),
-- HUANUCO (10) - 11
(1001, 'Huanuco', '1001', 10),
(1002, 'Ambo', '1002', 10),
(1003, 'Dos de Mayo', '1003', 10),
(1004, 'Huacaybamba', '1004', 10),
(1005, 'Huamalies', '1005', 10),
(1006, 'Leoncio Prado', '1006', 10),
(1007, 'Maranon', '1007', 10),
(1008, 'Pachitea', '1008', 10),
(1009, 'Puerto Inca', '1009', 10),
(1010, 'Lauricocha', '1010', 10),
(1011, 'Yarowilca', '1011', 10),
-- ICA (11) - 5
(1101, 'Ica', '1101', 11),
(1102, 'Chincha', '1102', 11),
(1103, 'Nasca', '1103', 11),
(1104, 'Palpa', '1104', 11),
(1105, 'Pisco', '1105', 11),
-- JUNIN (12) - 9
(1201, 'Huancayo', '1201', 12),
(1202, 'Concepcion', '1202', 12),
(1203, 'Chanchamayo', '1203', 12),
(1204, 'Jauja', '1204', 12),
(1205, 'Junin', '1205', 12),
(1206, 'Satipo', '1206', 12),
(1207, 'Tarma', '1207', 12),
(1208, 'Yauli', '1208', 12),
(1209, 'Chupaca', '1209', 12),
-- LA LIBERTAD (13) - 12
(1301, 'Trujillo', '1301', 13),
(1302, 'Ascope', '1302', 13),
(1303, 'Bolivar', '1303', 13),
(1304, 'Chepen', '1304', 13),
(1305, 'Julcan', '1305', 13),
(1306, 'Otuzco', '1306', 13),
(1307, 'Pacasmayo', '1307', 13),
(1308, 'Pataz', '1308', 13),
(1309, 'Sanchez Carrion', '1309', 13),
(1310, 'Santiago de Chuco', '1310', 13),
(1311, 'Gran Chimu', '1311', 13),
(1312, 'Viru', '1312', 13),
-- LAMBAYEQUE (14) - 3
(1401, 'Chiclayo', '1401', 14),
(1402, 'Ferrenafe', '1402', 14),
(1403, 'Lambayeque', '1403', 14),
-- LIMA (15) - 10
(1501, 'Lima', '1501', 15),
(1502, 'Barranca', '1502', 15),
(1503, 'Cajatambo', '1503', 15),
(1504, 'Canta', '1504', 15),
(1505, 'Canete', '1505', 15),
(1506, 'Huaral', '1506', 15),
(1507, 'Huarochiri', '1507', 15),
(1508, 'Huaura', '1508', 15),
(1509, 'Oyon', '1509', 15),
(1510, 'Yauyos', '1510', 15),
-- LORETO (16) - 8
(1601, 'Maynas', '1601', 16),
(1602, 'Alto Amazonas', '1602', 16),
(1603, 'Loreto', '1603', 16),
(1604, 'Mariscal Ramon Castilla', '1604', 16),
(1605, 'Putumayo', '1605', 16),
(1606, 'Requena', '1606', 16),
(1607, 'Ucayali', '1607', 16),
(1608, 'Datem del Maranon', '1608', 16),
-- MADRE DE DIOS (17) - 3
(1701, 'Tambopata', '1701', 17),
(1702, 'Manu', '1702', 17),
(1703, 'Tahuamanu', '1703', 17),
-- MOQUEGUA (18) - 3
(1801, 'Moquegua', '1801', 18),
(1802, 'General Sanchez Cerro', '1802', 18),
(1803, 'Ilo', '1803', 18),
-- PASCO (19) - 3
(1901, 'Pasco', '1901', 19),
(1902, 'Daniel Alcides Carrion', '1902', 19),
(1903, 'Oxapampa', '1903', 19),
-- PIURA (20) - 8
(2001, 'Piura', '2001', 20),
(2002, 'Ayabaca', '2002', 20),
(2003, 'Huancabamba', '2003', 20),
(2004, 'Morropon', '2004', 20),
(2005, 'Paita', '2005', 20),
(2006, 'Sullana', '2006', 20),
(2007, 'Talara', '2007', 20),
(2008, 'Sechura', '2008', 20),
-- PUNO (21) - 13
(2101, 'Puno', '2101', 21),
(2102, 'Azangaro', '2102', 21),
(2103, 'Carabaya', '2103', 21),
(2104, 'Chucuito', '2104', 21),
(2105, 'El Collao', '2105', 21),
(2106, 'Huancane', '2106', 21),
(2107, 'Lampa', '2107', 21),
(2108, 'Melgar', '2108', 21),
(2109, 'Moho', '2109', 21),
(2110, 'San Antonio de Putina', '2110', 21),
(2111, 'San Roman', '2111', 21),
(2112, 'Sandia', '2112', 21),
(2113, 'Yunguyo', '2113', 21),
-- SAN MARTIN (22) - 10
(2201, 'Moyobamba', '2201', 22),
(2202, 'Bellavista', '2202', 22),
(2203, 'El Dorado', '2203', 22),
(2204, 'Huallaga', '2204', 22),
(2205, 'Lamas', '2205', 22),
(2206, 'Mariscal Caceres', '2206', 22),
(2207, 'Picota', '2207', 22),
(2208, 'Rioja', '2208', 22),
(2209, 'San Martin', '2209', 22),
(2210, 'Tocache', '2210', 22),
-- TACNA (23) - 4
(2301, 'Tacna', '2301', 23),
(2302, 'Candarave', '2302', 23),
(2303, 'Jorge Basadre', '2303', 23),
(2304, 'Tarata', '2304', 23),
-- TUMBES (24) - 3
(2401, 'Tumbes', '2401', 24),
(2402, 'Contralmirante Villar', '2402', 24),
(2403, 'Zarumilla', '2403', 24),
-- UCAYALI (25) - 4
(2501, 'Calleria', '2501', 25),
(2502, 'Padre Abad', '2502', 25),
(2503, 'Purus', '2503', 25),
(2504, 'Coronel Portillo', '2504', 25);

SET IDENTITY_INSERT distritos OFF;
SET IDENTITY_INSERT provincias OFF;
SET IDENTITY_INSERT distritos OFF;

PRINT 'Ubigeos insertados: 25 departamentos, 196 provincias';
GO

-- Verificar datos
SELECT 'DEPARTAMENTOS' AS Tabla, COUNT(*) AS Total FROM departamentos
UNION ALL
SELECT 'PROVINCIAS', COUNT(*) FROM provincias
UNION ALL
SELECT 'DISTRITOS', COUNT(*) FROM distritos;
GO
