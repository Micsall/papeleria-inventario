# Módulo de productos con JDBC (GA7-220501096-AA2-EV01)

Programa de consola (stand-alone) en Java que se conecta a la base de datos MySQL
`papeleria_inventario` por medio de JDBC y realiza el CRUD de la tabla `producto`.

Aprendiz: Michel Alexandra Salcedo · Ficha 3336137 · SENA, Tecnólogo en Análisis y Desarrollo de Software.

## Estructura (paquetes)

| Paquete | Clases | Qué hace |
|---|---|---|
| `com.sena.papeleria.modelo` | `Producto`, `Categoria` | Representan las filas de las tablas (datos). |
| `com.sena.papeleria.util` | `ConexionBD` | Abre la conexión JDBC leyendo `bd.properties`. |
| `com.sena.papeleria.dao` | `ProductoDAO`, `CategoriaDAO` | Ejecutan las sentencias SQL (acceso a datos). |
| `com.sena.papeleria.app` | `Principal` | Menú de consola y validación de lo que escribe el usuario. |

## CRUD implementado (ProductoDAO)

| Operación | Método | Sentencia SQL |
|---|---|---|
| Insertar (Create) | `insertar` | `INSERT INTO producto ...` |
| Consultar (Read) | `listarTodos`, `buscarPorTexto`, `buscarPorId` | `SELECT ... JOIN categoria ...` |
| Actualizar (Update) | `actualizar`, `cambiarEstado` | `UPDATE producto SET ...` |
| Eliminar (Delete) | `eliminar` | `DELETE FROM producto WHERE ...` |

Reglas de negocio que respeta (las aplica la base de datos con triggers):
la existencia siempre nace en 0 y solo cambia con movimientos (RN13); no se inactiva un
producto con existencia mayor que 0 (RN10); no se elimina un producto que ya tiene movimientos.

## Estándar de codificación

| Elemento | Regla | Ejemplos del proyecto |
|---|---|---|
| Paquetes | minúsculas, sin guiones, dominio inverso | `com.sena.papeleria.dao` |
| Clases | PascalCase, sustantivo en singular; las de acceso a datos terminan en `DAO` | `Producto`, `ProductoDAO`, `ConexionBD` |
| Métodos | camelCase, empiezan con un verbo | `insertar`, `buscarPorTexto`, `cambiarEstado` |
| Variables y atributos | camelCase, nombre que dice qué guarda | `precioCompra`, `stockMinimo`, `idCategoria` |
| Constantes | MAYÚSCULAS con guion bajo, `static final` | `SQL_INSERTAR`, `LONGITUD_MAXIMA_CODIGO` |
| Documentación | Javadoc en clases y métodos públicos | ver `ProductoDAO` |
| Seguridad | `PreparedStatement` siempre; la clave no va en el código | `bd.properties` |

## Cómo ejecutarlo

1. Tener instalado **JDK 8 o superior** y **MySQL 8.0.16 o superior**.
2. En MySQL Workbench, ejecutar en orden los scripts de la carpeta `sql/` del repositorio:
   `01_estructura_papeleria.sql`, `02_reglas_triggers.sql` y `03_datos_iniciales.sql`
   (o solo `papeleria_script_completo.sql`).
3. En `src/main/resources/`, copiar `bd.properties.ejemplo` como `bd.properties` y escribir la clave de MySQL.
4. Abrir la carpeta `papeleria-jdbc` como proyecto Maven (NetBeans, IntelliJ o Eclipse) y ejecutar la clase
   `com.sena.papeleria.app.Principal`.

Por línea de comandos (con Maven instalado): `mvn compile exec:java -Dexec.mainClass=com.sena.papeleria.app.Principal`
