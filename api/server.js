/* server.js - Servicio web de registro e inicio de sesión.
   Proyecto: Software de gestión e inventario para una papelería.
   Evidencias GA7-220501096-AA5-EV01 y AA5-EV02.
   Los usuarios se guardan en memoria: al reiniciar el servidor se borran. */
'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');

const app = express();
const PUERTO = process.env.PORT || 3000;
const usuarios = new Map(); // nombre de usuario -> contraseña cifrada

app.use(express.json());

// Respuesta JSON uniforme: { ok, mensaje }
function responder(res, estado, ok, mensaje) {
  return res.status(estado).json({ ok: ok, mensaje: mensaje });
}

// Valida el formato de usuario y contraseña. Devuelve un texto de error o null.
function validar(usuario, contrasena) {
  if (typeof usuario !== 'string' || typeof contrasena !== 'string' || !usuario.trim() || !contrasena) {
    return 'Se requieren los campos usuario y contrasena.';
  }
  if (!/^[A-Za-z0-9_]{4,20}$/.test(usuario.trim())) {
    return 'El usuario debe tener entre 4 y 20 caracteres: letras, números o guion bajo.';
  }
  if (contrasena.length < 6 || contrasena.length > 50) {
    return 'La contraseña debe tener entre 6 y 50 caracteres.';
  }
  return null;
}

// GET /api/estado: comprueba que el servicio está funcionando
app.get('/api/estado', function (req, res) {
  return responder(res, 200, true, 'Servicio de autenticación en funcionamiento.');
});

// POST /api/registro: crea un usuario nuevo
app.post('/api/registro', function (req, res) {
  const cuerpo = req.body || {};
  const error = validar(cuerpo.usuario, cuerpo.contrasena);
  if (error) { return responder(res, 400, false, error); }
  const nombre = cuerpo.usuario.trim().toLowerCase();
  if (usuarios.has(nombre)) { return responder(res, 409, false, 'El usuario ya existe.'); }
  usuarios.set(nombre, bcrypt.hashSync(cuerpo.contrasena, 8));
  return responder(res, 201, true, 'Usuario registrado correctamente.');
});

// POST /api/login: valida usuario y contraseña
app.post('/api/login', function (req, res) {
  const cuerpo = req.body || {};
  if (typeof cuerpo.usuario !== 'string' || typeof cuerpo.contrasena !== 'string' || !cuerpo.usuario.trim() || !cuerpo.contrasena) {
    return responder(res, 400, false, 'Se requieren los campos usuario y contrasena.');
  }
  const nombre = cuerpo.usuario.trim().toLowerCase();
  const guardada = usuarios.get(nombre);
  if (!guardada || !bcrypt.compareSync(cuerpo.contrasena, guardada)) {
    return responder(res, 401, false, 'Error en la autenticación.'); // mismo mensaje para no revelar cuál dato falló
  }
  return responder(res, 200, true, 'Autenticación satisfactoria.');
});

// JSON mal formado o ruta inexistente
app.use(function (err, req, res, next) {
  if (err && err.type === 'entity.parse.failed') { return responder(res, 400, false, 'El cuerpo de la solicitud no es un JSON válido.'); }
  return next(err);
});
app.use(function (req, res) { return responder(res, 404, false, 'Ruta no encontrada.'); });

if (require.main === module) {
  app.listen(PUERTO, function () { console.log('API escuchando en http://localhost:' + PUERTO); });
}
module.exports = app;
