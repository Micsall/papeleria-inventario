-- =====================================================================
-- Software de gestión e inventario para una papelería
-- Evidencia GA6-220501096-AA2-EV03 - Script de la base de datos
-- Consultas de verificación (ejecutar una a una; sirven para las capturas)
-- Requisitos: haber ejecutado los pasos 1, 2 y 3.
-- =====================================================================

USE papeleria_inventario;

-- 1. Cantidad de registros por tabla (esperado: 2, 2, 10, 3, 8, 13, 30)
SELECT 'rol' AS tabla, COUNT(*) AS registros FROM rol
UNION ALL SELECT 'usuario', COUNT(*) FROM usuario
UNION ALL SELECT 'categoria', COUNT(*) FROM categoria
UNION ALL SELECT 'proveedor', COUNT(*) FROM proveedor
UNION ALL SELECT 'motivo_movimiento', COUNT(*) FROM motivo_movimiento
UNION ALL SELECT 'producto', COUNT(*) FROM producto
UNION ALL SELECT 'movimiento', COUNT(*) FROM movimiento;

-- 2. Listado de productos con categoría y proveedor (RF02)
SELECT p.codigo, p.nombre, c.nombre AS categoria, pr.nombre AS proveedor,
       p.precio_venta, p.existencia, p.stock_minimo, p.estado
  FROM producto p
  JOIN categoria c ON c.id_categoria = p.id_categoria
  LEFT JOIN proveedor pr ON pr.id_proveedor = p.id_proveedor
 ORDER BY p.codigo;

-- 3. Productos con stock bajo, solo activos (RN03)
SELECT codigo, nombre, existencia, stock_minimo
  FROM producto
 WHERE estado = 'ACTIVO' AND existencia <= stock_minimo
 ORDER BY codigo;

-- 4. Historial de movimientos, el más reciente primero (RF09)
SELECT m.id_movimiento, m.fecha_hora, p.codigo, mm.tipo, mm.nombre AS motivo,
       m.cantidad, u.nombre_completo AS usuario, pr.nombre AS proveedor, m.observacion
  FROM movimiento m
  JOIN producto p ON p.id_producto = m.id_producto
  JOIN motivo_movimiento mm ON mm.id_motivo = m.id_motivo
  JOIN usuario u ON u.id_usuario = m.id_usuario
  LEFT JOIN proveedor pr ON pr.id_proveedor = m.id_proveedor
 ORDER BY m.fecha_hora DESC, m.id_movimiento DESC;

-- 5. Conciliación: la existencia almacenada debe ser igual a entradas - salidas.
--    La columna "cuadra" debe ser 1 en todas las filas.
SELECT p.codigo, p.existencia AS almacenada,
       COALESCE(SUM(CASE WHEN mm.tipo = 'ENTRADA' THEN m.cantidad ELSE -m.cantidad END), 0) AS calculada,
       p.existencia = COALESCE(SUM(CASE WHEN mm.tipo = 'ENTRADA' THEN m.cantidad ELSE -m.cantidad END), 0) AS cuadra
  FROM producto p
  LEFT JOIN movimiento m ON m.id_producto = p.id_producto
  LEFT JOIN motivo_movimiento mm ON mm.id_motivo = m.id_motivo
 GROUP BY p.id_producto, p.codigo, p.existencia
 ORDER BY p.codigo;

-- 6. Usuarios con su rol
SELECT u.nombre_completo, r.nombre AS rol, u.estado
  FROM usuario u JOIN rol r ON r.id_rol = u.id_rol;

-- 7. Triggers creados (esperado: 6)
SHOW TRIGGERS;
