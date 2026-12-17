/* server.js - Punto de entrada de la API REST de la papelería.
   Proyecto: Software de gestión e inventario para una papelería.
   Evidencia GA7-220501096-AA5-EV03.
   Los datos se guardan en memoria: al reiniciar el servidor vuelven a los datos iniciales. */
'use strict';

const express = require('express');
const rutas = require('./src/rutas');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(express.json());

// Permite que el front-end de React (otro puerto) consuma la API.
app.use(function (req, res, siguiente) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') { return res.sendStatus(204); }
  return siguiente();
});

app.use('/api', rutas);

// Ruta inexistente
app.use(function (req, res) {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada.' });
});

// JSON mal formado u otro error inesperado
app.use(function (err, req, res, siguiente) {
  const estado = err.type === 'entity.parse.failed' ? 400 : 500;
  res.status(estado).json({ ok: false, mensaje: estado === 400 ? 'El cuerpo no es un JSON válido.' : 'Error interno del servidor.' });
});

if (require.main === module) {
  app.listen(PUERTO, function () {
    console.log('API escuchando en http://localhost:' + PUERTO);
  });
}

module.exports = app; // se exporta para las pruebas automáticas
