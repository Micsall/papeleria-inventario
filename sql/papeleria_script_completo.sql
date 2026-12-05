-- =====================================================================
-- Software de gestión e inventario para una papelería
-- Evidencia GA6-220501096-AA2-EV03 (estructura creada en EV02)
-- PASO 1 de 3: estructura de la base de datos y restricciones
--
-- Requisitos: MySQL 8.0.16 o superior (las restricciones CHECK solo se
-- aplican desde esa versión). Motor InnoDB (soporta llaves foráneas y
-- transacciones).
-- Cómo ejecutarlo: abrir en MySQL Workbench y pulsar el rayo (Execute).
-- =====================================================================

CREATE DATABASE IF NOT EXISTS papeleria_inventario
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE papeleria_inventario;

-- Se eliminan las tablas en orden inverso a sus dependencias para poder
-- volver a ejecutar el script sin errores.
DROP TABLE IF EXISTS movimiento;
DROP TABLE IF EXISTS producto;
DROP TABLE IF EXISTS usuario;
DROP TABLE IF EXISTS motivo_movimiento;
DROP TABLE IF EXISTS proveedor;
DROP TABLE IF EXISTS categoria;
DROP TABLE IF EXISTS rol;

-- ---------------------------------------------------------------------
-- 1. rol: perfil del usuario (Administrador, Empleado)
-- ---------------------------------------------------------------------
CREATE TABLE rol (
  id_rol INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador del rol',
  nombre VARCHAR(30) NOT NULL COMMENT 'Administrador o Empleado',
  PRIMARY KEY (id_rol),
  CONSTRAINT uq_rol_nombre UNIQUE (nombre)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Perfil de acceso del usuario';

-- ---------------------------------------------------------------------
-- 2. usuario: persona que registra los movimientos
-- ---------------------------------------------------------------------
CREATE TABLE usuario (
  id_usuario INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador del usuario',
  nombre_completo VARCHAR(100) NOT NULL COMMENT 'Nombre de la persona',
  id_rol INT NOT NULL COMMENT 'Rol asignado',
  estado ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO' COMMENT 'Un usuario con movimientos se inactiva, no se elimina',
  PRIMARY KEY (id_usuario),
  KEY idx_usuario_rol (id_rol),
  CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol)
    REFERENCES rol (id_rol) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Usuarios que registran movimientos';

-- ---------------------------------------------------------------------
-- 3. categoria: clasificación de los productos
-- ---------------------------------------------------------------------
CREATE TABLE categoria (
  id_categoria INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador de la categoría',
  nombre VARCHAR(50) NOT NULL COMMENT 'Cuadernos, Lapiceros, Marcadores, etc.',
  PRIMARY KEY (id_categoria),
  CONSTRAINT uq_categoria_nombre UNIQUE (nombre)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Categorías de producto';

-- ---------------------------------------------------------------------
-- 4. proveedor: quien surte la mercancía
-- ---------------------------------------------------------------------
CREATE TABLE proveedor (
  id_proveedor INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador del proveedor',
  nombre VARCHAR(100) NOT NULL COMMENT 'Nombre o razón social',
  telefono VARCHAR(20) NULL COMMENT 'Opcional; texto porque no se opera con él',
  correo VARCHAR(100) NULL COMMENT 'Opcional',
  estado ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO' COMMENT 'Con registros asociados se inactiva, no se elimina',
  PRIMARY KEY (id_proveedor),
  CONSTRAINT uq_proveedor_nombre UNIQUE (nombre)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Proveedores de mercancía';

-- ---------------------------------------------------------------------
-- 5. motivo_movimiento: razón de cada movimiento y si suma o resta
-- ---------------------------------------------------------------------
CREATE TABLE motivo_movimiento (
  id_motivo INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador del motivo',
  nombre VARCHAR(40) NOT NULL COMMENT 'Compra, Venta, Daño o pérdida, Ajuste de entrada, etc.',
  tipo ENUM('ENTRADA', 'SALIDA') NOT NULL COMMENT 'ENTRADA suma a la existencia; SALIDA resta',
  exige_observacion TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 en los ajustes: la observación es obligatoria',
  PRIMARY KEY (id_motivo),
  CONSTRAINT uq_motivo_nombre UNIQUE (nombre),
  CONSTRAINT chk_motivo_exige_observacion CHECK (exige_observacion IN (0, 1))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Motivos válidos de movimiento';

-- ---------------------------------------------------------------------
-- 6. producto: artículos que se controlan en el inventario
-- ---------------------------------------------------------------------
CREATE TABLE producto (
  id_producto INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador interno',
  codigo VARCHAR(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Código visible; único sin distinguir mayúsculas',
  nombre VARCHAR(100) NOT NULL COMMENT 'Incluye la presentación, p. ej. Resma carta 500 hojas',
  id_categoria INT NOT NULL COMMENT 'Categoría del producto',
  id_proveedor INT NULL COMMENT 'Proveedor principal (opcional)',
  precio_compra DECIMAL(10, 2) NOT NULL COMMENT 'Último costo conocido',
  precio_venta DECIMAL(10, 2) NOT NULL COMMENT 'Precio de catálogo',
  stock_minimo INT NOT NULL COMMENT 'Umbral de alerta de stock bajo',
  existencia INT NOT NULL DEFAULT 0 COMMENT 'Valor almacenado; solo cambia mediante movimientos (RN13)',
  estado ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO' COMMENT 'Con movimientos se inactiva, no se elimina',
  PRIMARY KEY (id_producto),
  CONSTRAINT uq_producto_codigo UNIQUE (codigo),
  KEY idx_producto_categoria (id_categoria),
  KEY idx_producto_proveedor (id_proveedor),
  CONSTRAINT fk_producto_categoria FOREIGN KEY (id_categoria)
    REFERENCES categoria (id_categoria) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_producto_proveedor FOREIGN KEY (id_proveedor)
    REFERENCES proveedor (id_proveedor) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_producto_precio_compra CHECK (precio_compra >= 0),
  CONSTRAINT chk_producto_precio_venta CHECK (precio_venta >= 0),
  CONSTRAINT chk_producto_stock_minimo CHECK (stock_minimo >= 0),
  CONSTRAINT chk_producto_existencia CHECK (existencia >= 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Productos del inventario';

-- ---------------------------------------------------------------------
-- 7. movimiento: historial de entradas y salidas (un producto por fila)
-- ---------------------------------------------------------------------
CREATE TABLE movimiento (
  id_movimiento INT NOT NULL AUTO_INCREMENT COMMENT 'Identificador del movimiento',
  id_producto INT NOT NULL COMMENT 'Producto que se movió',
  id_motivo INT NOT NULL COMMENT 'Razón; define si suma o resta',
  id_usuario INT NOT NULL COMMENT 'Quién lo registró',
  id_proveedor INT NULL COMMENT 'Quién surtió; opcional y solo en entradas (RN12)',
  cantidad INT NOT NULL COMMENT 'Unidades movidas; mayor que 0',
  fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'La asigna el sistema al registrar',
  observacion VARCHAR(255) NULL COMMENT 'Obligatoria en los ajustes',
  PRIMARY KEY (id_movimiento),
  KEY idx_movimiento_producto (id_producto),
  KEY idx_movimiento_motivo (id_motivo),
  KEY idx_movimiento_usuario (id_usuario),
  KEY idx_movimiento_proveedor (id_proveedor),
  CONSTRAINT fk_movimiento_producto FOREIGN KEY (id_producto)
    REFERENCES producto (id_producto) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_movimiento_motivo FOREIGN KEY (id_motivo)
    REFERENCES motivo_movimiento (id_motivo) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_movimiento_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_movimiento_proveedor FOREIGN KEY (id_proveedor)
    REFERENCES proveedor (id_proveedor) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_movimiento_cantidad CHECK (cantidad > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci
  COMMENT = 'Historial de movimientos; no se editan ni se eliminan';

-- ---------------------------------------------------------------------
-- Verificación de la estructura (ejecutar una a una para las capturas)
-- ---------------------------------------------------------------------
-- SHOW TABLES;
-- DESCRIBE producto;
-- SHOW CREATE TABLE movimiento;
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
