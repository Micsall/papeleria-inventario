# Documentación de la API REST - Papelería (GA7-220501096-AA5-EV03)

Proyecto: Software de gestión e inventario para una papelería
Aprendiz: Michel Alexandra Salcedo Echeverry · Ficha 3336137
URL base (local): `http://localhost:3000/api`
Formato: JSON. Respuestas de mensaje: `{ "ok": true|false, "mensaje": "..." }`

## Autenticación
Los servicios 1 a 3 son públicos. Los demás exigen el encabezado `Authorization: Bearer <token>`,
donde el token se obtiene con el servicio de login. Sin token se responde **401**.
Roles: `ADMIN` (todo) y `EMPLEADO` (no elimina productos ni administra proveedores → **403**).
Usuarios de prueba: `admin / admin123` y `empleado / emp123`.

## Resumen de servicios
| # | Método | Ruta | Descripción | Rol |
|---|--------|------|-------------|-----|
| 1 | GET | /estado | Comprueba que el servicio funciona | Público |
| 2 | POST | /registro | Registra un usuario (rol EMPLEADO) | Público |
| 3 | POST | /login | Inicia sesión y entrega un token | Público |
| 4 | GET | /categorias | Lista las categorías | Con sesión |
| 5 | GET | /motivos | Lista los motivos de movimiento | Con sesión |
| 6 | GET | /productos | Lista productos (filtros q, categoriaId, stockBajo) | Con sesión |
| 7 | GET | /productos/{id} | Consulta un producto | Con sesión |
| 8 | POST | /productos | Crea un producto (existencia inicia en 0) | Con sesión |
| 9 | PUT | /productos/{id} | Modifica un producto | Con sesión |
| 10 | DELETE | /productos/{id} | Elimina un producto sin existencia | ADMIN |
| 11 | GET | /movimientos | Historial de movimientos | Con sesión |
| 12 | POST | /movimientos | Registra una entrada o salida | Con sesión |
| 13 | GET | /proveedores | Lista proveedores | Con sesión |
| 14 | POST | /proveedores | Crea un proveedor | ADMIN |
| 15 | PUT | /proveedores/{id} | Modifica un proveedor | ADMIN |
| 16 | DELETE | /proveedores/{id} | Elimina un proveedor | ADMIN |

## Detalle de cada servicio

### 1. GET /estado
Respuesta **200**: `{ "ok": true, "mensaje": "Servicio en funcionamiento." }`

### 2. POST /registro
Cuerpo: `{ "usuario": "michel01", "contrasena": "Clave123" }`
Validaciones: usuario de 4 a 20 caracteres (letras, números o guion bajo); contraseña de 6 a 50.
Respuestas: **201** usuario registrado · **400** datos inválidos · **409** el usuario ya existe.

### 3. POST /login
Cuerpo: `{ "usuario": "admin", "contrasena": "admin123" }`
Respuestas: **200** `{ "ok": true, "mensaje": "Autenticación satisfactoria.", "token": "...", "usuario": { "usuario": "admin", "nombre": "Administrador", "rol": "ADMIN" } }`
· **401** "Error en la autenticación." · **400** faltan datos.

### 4. GET /categorias  y  5. GET /motivos
Respuesta **200**: lista de objetos. Categoría: `{ "id": 1, "nombre": "Cuadernos" }`.
Motivo: `{ "id": 1, "nombre": "Compra a proveedor", "tipo": "ENTRADA" }` (tipo ENTRADA o SALIDA).

### 6. GET /productos
Parámetros opcionales (query): `q` (texto en código o nombre), `categoriaId`, `stockBajo=true`
(productos activos con existencia menor o igual al stock mínimo).
Ejemplo: `GET /api/productos?q=lapi&stockBajo=true`
Respuesta **200**: lista de productos.
`{ "id": 2, "codigo": "ESC-001", "nombre": "Lapicero azul", "categoriaId": 2, "precio": 1200, "existencia": 8, "stockMinimo": 20, "activo": true }`

### 7. GET /productos/{id}
Respuestas: **200** el producto · **404** no encontrado.

### 8. POST /productos
Cuerpo: `{ "codigo": "BOR-100", "nombre": "Borrador de nata", "categoriaId": 5, "precio": 1500, "stockMinimo": 5 }`
Validaciones: código y nombre obligatorios; la categoría debe existir; precio mayor a 0; stock mínimo no negativo.
Regla RN13: la existencia siempre inicia en 0.
Respuestas: **201** producto creado · **400** datos inválidos · **409** código repetido.

### 9. PUT /productos/{id}
Cuerpo igual al de crear, más `"activo": true|false`. No cambia la existencia (RN13).
Regla RN10: no se puede inactivar un producto con existencia mayor a 0.
Respuestas: **200** producto modificado · **400** datos inválidos · **404** no encontrado · **409** código repetido o RN10.

### 10. DELETE /productos/{id}   (solo ADMIN)
Respuestas: **200** eliminado · **403** no es administrador · **404** no encontrado · **409** el producto tiene existencia.

### 11. GET /movimientos
Respuesta **200**: lista de movimientos, el más reciente primero.
`{ "id": 1, "fecha": "2026-12-16T19:34:28.000Z", "productoId": 2, "productoNombre": "Lapicero azul", "motivoNombre": "Compra a proveedor", "tipo": "ENTRADA", "cantidad": 30, "usuario": "admin" }`

### 12. POST /movimientos
Cuerpo: `{ "productoId": 2, "motivoId": 1, "cantidad": 30 }`
La entrada suma a la existencia y la salida resta (RN13: es la única forma de cambiarla).
Respuestas: **201** movimiento registrado · **400** producto/motivo inexistente o cantidad inválida ·
**409** producto inactivo o salida mayor a la existencia.

### 13. GET /proveedores
Respuesta **200**: `[ { "id": 1, "nombre": "Distribuidora Papel Norte", "telefono": "3001234567", "correo": "ventas@papelnorte.com" } ]`

### 14. POST /proveedores   y   15. PUT /proveedores/{id}   (solo ADMIN)
Cuerpo: `{ "nombre": "Papelería Sur", "telefono": "3001112233", "correo": "info@papeleriasur.com" }`
Validaciones: nombre obligatorio; teléfono de 7 a 10 dígitos; correo con formato válido.
Respuestas: **201** (crear) o **200** (modificar) · **400** datos inválidos · **403** no es administrador · **404** no encontrado.

### 16. DELETE /proveedores/{id}   (solo ADMIN)
Respuestas: **200** eliminado · **403** no es administrador · **404** no encontrado.

## Otros códigos
**404** ruta inexistente · **400** si el cuerpo no es un JSON válido · **500** error interno.
