/* autenticacion.js - Registro, inicio de sesión y protección de rutas con token. */
'use strict';

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { datos } = require('./datos');

const sesiones = new Map(); // token -> { usuario, nombre, rol }

// Respuesta JSON uniforme: { ok, mensaje, ...extra }
function responder(res, estado, ok, mensaje, extra) {
  return res.status(estado).json(Object.assign({ ok: ok, mensaje: mensaje }, extra || {}));
}

// Valida el formato de usuario y contraseña. Devuelve un texto de error o null.
function validarCredenciales(usuario, contrasena) {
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

// POST /api/registro: crea un usuario con rol EMPLEADO
function registro(req, res) {
  const c = req.body || {};
  const error = validarCredenciales(c.usuario, c.contrasena);
  if (error) { return responder(res, 400, false, error); }
  const nombre = c.usuario.trim().toLowerCase();
  if (datos.usuarios.some(function (u) { return u.usuario === nombre; })) {
    return responder(res, 409, false, 'El usuario ya existe.');
  }
  datos.usuarios.push({ usuario: nombre, clave: bcrypt.hashSync(c.contrasena, 8), nombre: nombre, rol: 'EMPLEADO' });
  return responder(res, 201, true, 'Usuario registrado correctamente.');
}

// POST /api/login: valida las credenciales y entrega un token
function login(req, res) {
  const c = req.body || {};
  if (typeof c.usuario !== 'string' || typeof c.contrasena !== 'string' || !c.usuario.trim() || !c.contrasena) {
    return responder(res, 400, false, 'Se requieren los campos usuario y contrasena.');
  }
  const u = datos.usuarios.find(function (x) { return x.usuario === c.usuario.trim().toLowerCase(); });
  if (!u || !bcrypt.compareSync(c.contrasena, u.clave)) {
    return responder(res, 401, false, 'Error en la autenticación.'); // no revela cuál dato falló
  }
  const token = crypto.randomBytes(24).toString('hex');
  sesiones.set(token, { usuario: u.usuario, nombre: u.nombre, rol: u.rol });
  return responder(res, 200, true, 'Autenticación satisfactoria.', {
    token: token, usuario: { usuario: u.usuario, nombre: u.nombre, rol: u.rol },
  });
}

// Middleware: exige el encabezado "Authorization: Bearer <token>"
function exigirSesion(req, res, siguiente) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.startsWith('Bearer ') ? encabezado.slice(7) : '';
  const sesion = sesiones.get(token);
  if (!sesion) { return responder(res, 401, false, 'Debe iniciar sesión para usar este servicio.'); }
  req.sesion = sesion;
  return siguiente();
}

// Middleware: exige que el usuario tenga rol ADMIN
function exigirAdmin(req, res, siguiente) {
  if (req.sesion.rol !== 'ADMIN') {
    return responder(res, 403, false, 'Solo el administrador puede realizar esta acción.');
  }
  return siguiente();
}

module.exports = { responder, registro, login, exigirSesion, exigirAdmin };
