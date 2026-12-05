-- =====================================================================
-- Software de gestión e inventario para una papelería
-- Evidencia GA6-220501096-AA2-EV03 - Script de la base de datos
-- PASO 3 de 3: datos iniciales de demostración
--
-- Son los mismos datos de demostración de la aplicación web (datos.js):
-- 2 roles, 2 usuarios, 10 categorías, 3 proveedores, 8 motivos,
-- 13 productos y 30 movimientos.
--
-- Los productos se crean con existencia 0 y se cargan los movimientos;
-- los triggers del paso 2 calculan la existencia de cada producto.
-- Requisitos: ejecutar DESPUÉS de los pasos 1 y 2.
-- =====================================================================

USE papeleria_inventario;
SET NAMES utf8mb4;

INSERT INTO rol (id_rol, nombre) VALUES
  (1, 'Administrador'),
  (2, 'Empleado');

INSERT INTO usuario (id_usuario, nombre_completo, id_rol, estado) VALUES
  (1, 'Administrador (demo)', 1, 'ACTIVO'),
  (2, 'Empleado (demo)', 2, 'ACTIVO');

INSERT INTO categoria (id_categoria, nombre) VALUES
  (1, 'Cuadernos'),
  (2, 'Lapiceros'),
  (3, 'Lápices'),
  (4, 'Colores'),
  (5, 'Marcadores'),
  (6, 'Hojas'),
  (7, 'Carpetas'),
  (8, 'Borradores'),
  (9, 'Sacapuntas'),
  (10, 'Material de oficina');

INSERT INTO proveedor (id_proveedor, nombre, telefono, correo, estado) VALUES
  (1, 'Distribuidora Escolar (demo)', '3000000001', 'ventas@escolar-demo.test', 'ACTIVO'),
  (2, 'Papeles y Útiles (demo)', '3000000002', NULL, 'ACTIVO'),
  (3, 'Importadora de Oficina (demo)', NULL, 'pedidos@oficina-demo.test', 'ACTIVO');

INSERT INTO motivo_movimiento (id_motivo, nombre, tipo, exige_observacion) VALUES
  (1, 'Inventario inicial', 'ENTRADA', 0),
  (2, 'Compra', 'ENTRADA', 0),
  (3, 'Devolución', 'ENTRADA', 0),
  (4, 'Ajuste de entrada', 'ENTRADA', 1),
  (5, 'Venta', 'SALIDA', 0),
  (6, 'Daño o pérdida', 'SALIDA', 0),
  (7, 'Uso interno', 'SALIDA', 0),
  (8, 'Ajuste de salida', 'SALIDA', 1);

-- La existencia no se escribe: nace en 0 y la mueven los movimientos.
INSERT INTO producto
  (id_producto, codigo, nombre, id_categoria, id_proveedor, precio_compra, precio_venta, stock_minimo) VALUES
  (1, 'CUA-001', 'Cuaderno cuadriculado 100 hojas', 1, 1, 3200, 4500, 10),
  (2, 'CUA-002', 'Cuaderno rayado 50 hojas', 1, 1, 1800, 2800, 15),
  (3, 'LAP-001', 'Lapicero azul punta media', 2, 2, 700, 1200, 30),
  (4, 'LAP-002', 'Lapicero negro punta fina', 2, 2, 800, 1300, 30),
  (5, 'LPZ-001', 'Lápiz negro HB', 3, 2, 500, 900, 20),
  (6, 'COL-001', 'Caja de colores x12', 4, 3, 4500, 7000, 8),
  (7, 'MAR-001', 'Marcador permanente negro', 5, 3, 1800, 2800, 10),
  (8, 'HOJ-001', 'Resma carta 500 hojas', 6, 1, 14500, 18000, 5),
  (9, 'CAR-001', 'Carpeta plástica oficio', 7, 1, 1500, 2500, 10),
  (10, 'BOR-001', 'Borrador de nata', 8, 2, 300, 600, 25),
  (11, 'SAC-001', 'Sacapuntas metálico', 9, 3, 400, 800, 20),
  (12, 'OFI-001', 'Cinta pegante transparente', 10, NULL, 1200, 2000, 10),
  (13, 'COR-001', 'Corrector líquido', 10, 3, 2500, 4000, 5);

-- Movimientos: el primer bloque es el inventario inicial de cada producto
-- (hace 30 días); luego ventas, compras, daños, ajustes y una devolución.
INSERT INTO movimiento
  (id_producto, id_motivo, id_usuario, id_proveedor, cantidad, fecha_hora, observacion) VALUES
  (1, 1, 1, NULL, 40, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (2, 1, 1, NULL, 60, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (3, 1, 1, NULL, 100, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (4, 1, 1, NULL, 100, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (5, 1, 1, NULL, 80, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (6, 1, 1, NULL, 30, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (7, 1, 1, NULL, 40, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (8, 1, 1, NULL, 25, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (9, 1, 1, NULL, 50, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (10, 1, 1, NULL, 60, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (11, 1, 1, NULL, 50, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (12, 1, 1, NULL, 30, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (13, 1, 1, NULL, 12, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 30 DAY), INTERVAL 9 HOUR), NULL),
  (1, 5, 2, NULL, 15, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 20 DAY), INTERVAL 10 HOUR), NULL),
  (3, 5, 2, NULL, 40, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 20 DAY), INTERVAL 11 HOUR), NULL),
  (7, 5, 2, NULL, 22, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 20 DAY), INTERVAL 12 HOUR), NULL),
  (6, 5, 2, NULL, 12, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 20 DAY), INTERVAL 15 HOUR), NULL),
  (1, 2, 1, 1, 20, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 14 DAY), INTERVAL 9 HOUR), NULL),
  (8, 2, 1, 1, 10, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 14 DAY), INTERVAL 9 HOUR), NULL),
  (3, 5, 2, NULL, 30, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 10 DAY), INTERVAL 10 HOUR), NULL),
  (7, 5, 2, NULL, 10, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 10 DAY), INTERVAL 11 HOUR), NULL),
  (6, 5, 2, NULL, 10, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 10 DAY), INTERVAL 12 HOUR), NULL),
  (2, 5, 2, NULL, 20, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 10 DAY), INTERVAL 14 HOUR), NULL),
  (5, 5, 2, NULL, 30, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 10 DAY), INTERVAL 16 HOUR), NULL),
  (13, 5, 2, NULL, 12, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 8 DAY), INTERVAL 10 HOUR), NULL),
  (10, 6, 1, NULL, 5, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 5 DAY), INTERVAL 9 HOUR), 'Se rompieron al desempacar'),
  (8, 7, 1, NULL, 3, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 5 DAY), INTERVAL 10 HOUR), NULL),
  (11, 8, 1, NULL, 2, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 5 DAY), INTERVAL 11 HOUR), 'Conteo físico: faltaban 2 unidades'),
  (3, 5, 2, NULL, 5, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 2 DAY), INTERVAL 10 HOUR), NULL),
  (1, 3, 2, NULL, 2, DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 2 DAY), INTERVAL 11 HOUR), NULL);

-- Verificación (ejecutar una a una para las capturas):
-- SELECT COUNT(*) FROM movimiento;   -- debe dar 30
-- SELECT codigo, existencia FROM producto ORDER BY id_producto;
