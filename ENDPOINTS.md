# ENDPOINTS - API de autenticación (GA7-220501096-AA5-EV02)

Proyecto: Software de gestión e inventario para una papelería
Aprendiz: Michel Alexandra Salcedo · Ficha 3336137
URL base (local): http://localhost:3000

| # | Método | Endpoint | Descripción | Cuerpo (JSON) | Respuestas |
|---|--------|----------|-------------|---------------|------------|
| 1 | GET  | /api/estado   | Comprueba que el servicio funciona | — | 200 |
| 2 | POST | /api/registro | Registra un usuario nuevo | { "usuario": "michel01", "contrasena": "Clave123" } | 201 creado · 400 datos inválidos · 409 usuario repetido |
| 3 | POST | /api/login    | Inicia sesión (valida usuario y contraseña) | { "usuario": "michel01", "contrasena": "Clave123" } | 200 "Autenticación satisfactoria." · 401 "Error en la autenticación." · 400 faltan datos |

Reglas: usuario de 4 a 20 caracteres (letras, números o guion bajo); contraseña de 6 a 50 caracteres.
Cualquier otra ruta responde 404.

Repositorio: https://github.com/Micsall/papeleria-inventario (carpeta api/)
