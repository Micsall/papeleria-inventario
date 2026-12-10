# API de autenticación (registro e inicio de sesión)

Servicio web hecho con Node.js y Express para el proyecto de inventario de la papelería (GA7-220501096-AA5).

## Cómo ejecutarla
1. Instale Node.js (https://nodejs.org) y compruebe con `node -v`.
2. Abra una terminal dentro de la carpeta `api` y ejecute:
   ```
   npm install
   npm start
   ```
3. Debe aparecer: `API escuchando en http://localhost:3000`.

Los usuarios se guardan en memoria: al detener y volver a iniciar el servidor se borran.

## Endpoints
Ver el archivo `ENDPOINTS.md` de la carpeta principal.

## Pruebas
Importe en Postman el archivo `Papeleria_API_AA5_EV02.postman_collection.json` y ejecute las solicitudes en orden.
