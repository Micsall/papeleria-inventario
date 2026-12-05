-- =====================================================================
-- Software de gestión e inventario para una papelería
-- Evidencia GA6-220501096-AA2-EV03 - Script de la base de datos
-- PASO 2 de 3: reglas del negocio dentro de la base de datos (triggers)
--
-- Qué es un trigger: un bloque de código que MySQL ejecuta solo, justo
-- antes o después de insertar, actualizar o borrar una fila. Se usa aquí
-- para las reglas que una restricción (PK, FK, CHECK) no puede expresar
-- porque necesitan mirar otras tablas.
--
-- Requisitos: ejecutar DESPUÉS de 01_estructura_papeleria.sql.
-- En MySQL Workbench se ejecuta completo con el rayo (Execute).
-- =====================================================================

USE papeleria_inventario;

DELIMITER $$

-- ---------------------------------------------------------------------
-- PRODUCTO
-- ---------------------------------------------------------------------

-- RF01 y RN13: todo producto nace con existencia 0, sin importar lo que
-- se intente insertar. La existencia solo la mueven los movimientos.
DROP TRIGGER IF EXISTS trg_producto_antes_insertar$$
CREATE TRIGGER trg_producto_antes_insertar
BEFORE INSERT ON producto
FOR EACH ROW
BEGIN
  SET NEW.existencia = 0;
END$$

-- RN13: la existencia solo puede cambiar si el nuevo valor coincide con
--       (entradas - salidas) del historial de movimientos. Así nadie puede
--       escribir una existencia "a mano" (por ejemplo, 999).
-- RN10: no se da de baja (INACTIVO) un producto que aún tiene unidades.
DROP TRIGGER IF EXISTS trg_producto_antes_actualizar$$
CREATE TRIGGER trg_producto_antes_actualizar
BEFORE UPDATE ON producto
FOR EACH ROW
BEGIN
  DECLARE v_calculada INT;

  IF NEW.existencia <> OLD.existencia THEN
    SELECT COALESCE(SUM(CASE WHEN mm.tipo = 'ENTRADA' THEN m.cantidad ELSE -m.cantidad END), 0)
      INTO v_calculada
      FROM movimiento m
      JOIN motivo_movimiento mm ON mm.id_motivo = m.id_motivo
     WHERE m.id_producto = OLD.id_producto;

    IF NEW.existencia <> v_calculada THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'RN13: la existencia solo cambia mediante movimientos.';
    END IF;
  END IF;

  IF OLD.estado = 'ACTIVO' AND NEW.estado = 'INACTIVO' AND NEW.existencia > 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'RN10: no se puede dar de baja un producto con existencia mayor que 0.';
  END IF;
END$$

-- ---------------------------------------------------------------------
-- MOVIMIENTO
-- ---------------------------------------------------------------------

-- Validaciones antes de guardar un movimiento nuevo.
DROP TRIGGER IF EXISTS trg_movimiento_antes_insertar$$
CREATE TRIGGER trg_movimiento_antes_insertar
BEFORE INSERT ON movimiento
FOR EACH ROW
BEGIN
  DECLARE v_estado      VARCHAR(10);
  DECLARE v_existencia  INT;
  DECLARE v_tipo        VARCHAR(10);
  DECLARE v_exige_obs   TINYINT;

  SELECT estado, existencia INTO v_estado, v_existencia
    FROM producto WHERE id_producto = NEW.id_producto;

  SELECT tipo, exige_observacion INTO v_tipo, v_exige_obs
    FROM motivo_movimiento WHERE id_motivo = NEW.id_motivo;

  -- RN10: un producto inactivo no recibe movimientos.
  IF v_estado = 'INACTIVO' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'RN10: el producto esta inactivo y no recibe movimientos.';
  END IF;

  -- RN06: los motivos de ajuste exigen una observación.
  IF v_exige_obs = 1 AND (NEW.observacion IS NULL OR TRIM(NEW.observacion) = '') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'RN06: este motivo exige una observacion.';
  END IF;

  -- RN12: el proveedor solo aplica a las entradas.
  IF NEW.id_proveedor IS NOT NULL AND v_tipo = 'SALIDA' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'RN12: el proveedor solo se registra en entradas.';
  END IF;

  -- RN01: una salida no puede dejar el stock en negativo.
  IF v_tipo = 'SALIDA' AND NEW.cantidad > v_existencia THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'RN01: la salida es mayor que la existencia disponible.';
  END IF;
END$$

-- RN13: al guardarse el movimiento, la existencia del producto se actualiza
-- en la misma operación (si algo falla, no se guarda ninguna de las dos).
DROP TRIGGER IF EXISTS trg_movimiento_despues_insertar$$
CREATE TRIGGER trg_movimiento_despues_insertar
AFTER INSERT ON movimiento
FOR EACH ROW
BEGIN
  DECLARE v_tipo VARCHAR(10);

  SELECT tipo INTO v_tipo FROM motivo_movimiento WHERE id_motivo = NEW.id_motivo;

  UPDATE producto
     SET existencia = existencia + IF(v_tipo = 'ENTRADA', NEW.cantidad, -NEW.cantidad)
   WHERE id_producto = NEW.id_producto;
END$$

-- RN06: los movimientos son inmutables: no se editan ni se eliminan.
-- Un error se corrige con un movimiento de ajuste (con observación).
DROP TRIGGER IF EXISTS trg_movimiento_antes_actualizar$$
CREATE TRIGGER trg_movimiento_antes_actualizar
BEFORE UPDATE ON movimiento
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'RN06: los movimientos no se editan. Registra un ajuste.';
END$$

DROP TRIGGER IF EXISTS trg_movimiento_antes_eliminar$$
CREATE TRIGGER trg_movimiento_antes_eliminar
BEFORE DELETE ON movimiento
FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'RN06: los movimientos no se eliminan. Registra un ajuste.';
END$$

DELIMITER ;

-- Verificación (ejecutar una a una para las capturas):
-- SHOW TRIGGERS;
