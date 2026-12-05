-- =====================================================================
-- Software de gestión e inventario para una papelería
-- Evidencia GA6-220501096-AA2-EV03 - Script de la base de datos
-- Pruebas de las reglas y restricciones
--
-- Ejecutar UNA instrucción a la vez (seleccionarla y Ctrl+Enter).
-- Las pruebas 1 a 11 DEBEN FALLAR: que salga el error es el resultado
-- correcto, porque la base de datos protege los datos.
-- Las pruebas 12 y 13 deben funcionar.
-- Requisitos: haber ejecutado los pasos 1, 2 y 3.
-- =====================================================================

USE papeleria_inventario;

-- 1. UNIQUE: código repetido (sin distinguir mayúsculas)  -> error 1062
INSERT INTO producto (codigo, nombre, id_categoria, precio_compra, precio_venta, stock_minimo)
VALUES ('cua-001', 'Duplicado', 1, 1000, 2000, 5);

-- 2. CHECK: precio negativo  -> error de restricción CHECK (3819 en MySQL)
INSERT INTO producto (codigo, nombre, id_categoria, precio_compra, precio_venta, stock_minimo)
VALUES ('TST-001', 'Producto de prueba', 1, -5, 2000, 5);

-- 3. FK: categoría que no existe  -> error 1452
INSERT INTO producto (codigo, nombre, id_categoria, precio_compra, precio_venta, stock_minimo)
VALUES ('TST-002', 'Producto de prueba', 99, 1000, 2000, 5);

-- 4. FK RESTRICT: borrar una categoría que tiene productos  -> error 1451
DELETE FROM categoria WHERE id_categoria = 1;

-- 5. RN13: escribir la existencia a mano  -> error 1644 (mensaje RN13)
UPDATE producto SET existencia = 999 WHERE codigo = 'CUA-001';

-- 6. RN06: editar un movimiento  -> error 1644 (mensaje RN06)
UPDATE movimiento SET cantidad = 5 WHERE id_movimiento = 1;

-- 7. RN06: eliminar un movimiento  -> error 1644 (mensaje RN06)
DELETE FROM movimiento WHERE id_movimiento = 1;

-- 8. RN01: salida mayor que la existencia (CUA-001 tiene 47)  -> error 1644 (mensaje RN01)
INSERT INTO movimiento (id_producto, id_motivo, id_usuario, cantidad)
VALUES (1, 5, 2, 500);

-- 9. RN12: proveedor en una salida  -> error 1644 (mensaje RN12)
INSERT INTO movimiento (id_producto, id_motivo, id_usuario, id_proveedor, cantidad)
VALUES (1, 5, 2, 1, 1);

-- 10. RN06: ajuste sin observación  -> error 1644 (mensaje RN06)
INSERT INTO movimiento (id_producto, id_motivo, id_usuario, cantidad)
VALUES (1, 8, 1, 1);

-- 11. RN10: dar de baja un producto con existencia  -> error 1644 (mensaje RN10)
UPDATE producto SET estado = 'INACTIVO' WHERE codigo = 'CUA-001';

-- 12. Entrada válida: la existencia de CUA-001 pasa de 47 a 57 automáticamente
INSERT INTO movimiento (id_producto, id_motivo, id_usuario, id_proveedor, cantidad)
VALUES (1, 2, 1, 1, 10);
SELECT codigo, existencia FROM producto WHERE codigo = 'CUA-001';   -- 57

-- 13. Salida válida: la existencia de CUA-001 vuelve de 57 a 47
INSERT INTO movimiento (id_producto, id_motivo, id_usuario, cantidad)
VALUES (1, 5, 2, 10);
SELECT codigo, existencia FROM producto WHERE codigo = 'CUA-001';   -- 47
