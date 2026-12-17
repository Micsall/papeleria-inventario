# API REST de la papelería (GA7-220501096-AA5-EV03)

API hecha con Node.js y Express para el software de gestión e inventario de una papelería.
Cubre: registro, inicio de sesión (con token y roles), productos, categorías, movimientos,
motivos y proveedores, con las reglas de negocio RN10 y RN13.

## Cómo ejecutarla
1. Instale Node.js (https://nodejs.org) y compruebe con `node -v`.
2. En esta carpeta: `npm install` y luego `npm start`.
3. Debe aparecer: `API escuchando en http://localhost:3000`.

## Pruebas automáticas
`npm test` ejecuta 20 verificaciones sobre los servicios.

## Documentación
Ver `DOCUMENTACION_API.md` (cada servicio, parámetros, validaciones y respuestas).
Para Postman, importe `Papeleria_API_AA5_EV03.postman_collection.json` y ejecute las solicitudes en orden.

Los datos se guardan en memoria: al reiniciar el servidor vuelven a los datos iniciales.
