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
