/* rutas.js - Servicios REST: productos, categorías, motivos, movimientos y proveedores. */
'use strict';

const express = require('express');
const { datos, siguienteId } = require('./datos');
const { responder, registro, login, exigirSesion, exigirAdmin } = require('./autenticacion');

const router = express.Router();

// ---------- Servicios públicos ----------
router.get('/estado', function (req, res) {
  return responder(res, 200, true, 'Servicio en funcionamiento.');
});
router.post('/registro', registro);
router.post('/login', login);

// Todo lo que sigue requiere sesión iniciada.
router.use(exigirSesion);

// ---------- Validaciones ----------
// Valida los datos de un producto. Devuelve un texto de error o null.
function validarProducto(p) {
  if (!p || typeof p.codigo !== 'string' || !p.codigo.trim()) { return 'El código es obligatorio.'; }
  if (typeof p.nombre !== 'string' || !p.nombre.trim()) { return 'El nombre es obligatorio.'; }
  if (!datos.categorias.some(function (c) { return c.id === Number(p.categoriaId); })) { return 'La categoría no existe.'; }
  if (!(Number(p.precio) > 0)) { return 'El precio debe ser mayor a 0.'; }
  if (!(Number(p.stockMinimo) >= 0)) { return 'El stock mínimo no puede ser negativo.'; }
  return null;
}

// Valida los datos de un proveedor. Devuelve un texto de error o null.
function validarProveedor(p) {
  if (!p || typeof p.nombre !== 'string' || !p.nombre.trim()) { return 'El nombre es obligatorio.'; }
  if (!/^[0-9]{7,10}$/.test(String(p.telefono))) { return 'El teléfono debe tener de 7 a 10 dígitos.'; }
  if (!/^\S+@\S+\.\S+$/.test(String(p.correo))) { return 'El correo no es válido.'; }
  return null;
}

// ---------- Categorías y motivos ----------
router.get('/categorias', function (req, res) { return res.json(datos.categorias); });
router.get('/motivos', function (req, res) { return res.json(datos.motivos); });

// ---------- Productos ----------
// GET /api/productos?q=texto&categoriaId=2&stockBajo=true
router.get('/productos', function (req, res) {
  const q = String(req.query.q || '').toLowerCase();
  let lista = datos.productos.filter(function (p) {
    return (p.codigo + ' ' + p.nombre).toLowerCase().includes(q);
  });
  if (req.query.categoriaId) {
    lista = lista.filter(function (p) { return p.categoriaId === Number(req.query.categoriaId); });
  }
  if (req.query.stockBajo === 'true') {
    lista = lista.filter(function (p) { return p.activo && p.existencia <= p.stockMinimo; });
  }
  return res.json(lista);
});

router.get('/productos/:id', function (req, res) {
  const p = datos.productos.find(function (x) { return x.id === Number(req.params.id); });
  if (!p) { return responder(res, 404, false, 'Producto no encontrado.'); }
  return res.json(p);
});

// POST /api/productos: la existencia siempre inicia en 0 (regla RN13)
router.post('/productos', function (req, res) {
  const error = validarProducto(req.body);
  if (error) { return responder(res, 400, false, error); }
  const b = req.body;
  if (datos.productos.some(function (x) { return x.codigo.toLowerCase() === b.codigo.trim().toLowerCase(); })) {
    return responder(res, 409, false, 'Ya existe un producto con ese código.');
  }
  const nuevo = {
    id: siguienteId(datos.productos), codigo: b.codigo.trim(), nombre: b.nombre.trim(),
    categoriaId: Number(b.categoriaId), precio: Number(b.precio), existencia: 0,
    stockMinimo: Number(b.stockMinimo), activo: true,
  };
  datos.productos.push(nuevo);
  return res.status(201).json(nuevo);
});

// PUT /api/productos/:id: no cambia la existencia (RN13); no inactiva con existencia (RN10)
router.put('/productos/:id', function (req, res) {
  const actual = datos.productos.find(function (x) { return x.id === Number(req.params.id); });
  if (!actual) { return responder(res, 404, false, 'Producto no encontrado.'); }
  const error = validarProducto(req.body);
  if (error) { return responder(res, 400, false, error); }
  const b = req.body;
  if (datos.productos.some(function (x) { return x.id !== actual.id && x.codigo.toLowerCase() === b.codigo.trim().toLowerCase(); })) {
    return responder(res, 409, false, 'Ya existe un producto con ese código.');
  }
  const activo = b.activo === undefined ? actual.activo : Boolean(b.activo);
  if (!activo && actual.activo && actual.existencia > 0) {
    return responder(res, 409, false, 'No se puede inactivar un producto con existencia mayor a 0 (RN10).');
  }
  Object.assign(actual, {
    codigo: b.codigo.trim(), nombre: b.nombre.trim(), categoriaId: Number(b.categoriaId),
    precio: Number(b.precio), stockMinimo: Number(b.stockMinimo), activo: activo,
  });
  return res.json(actual);
});

// DELETE /api/productos/:id: solo ADMIN y solo si no tiene existencia
router.delete('/productos/:id', exigirAdmin, function (req, res) {
  const p = datos.productos.find(function (x) { return x.id === Number(req.params.id); });
  if (!p) { return responder(res, 404, false, 'Producto no encontrado.'); }
  if (p.existencia > 0) { return responder(res, 409, false, 'No se puede eliminar un producto con existencia mayor a 0.'); }
  datos.productos = datos.productos.filter(function (x) { return x.id !== p.id; });
  return responder(res, 200, true, 'Producto eliminado.');
});

// ---------- Movimientos ----------
router.get('/movimientos', function (req, res) { return res.json(datos.movimientos); });

// POST /api/movimientos: única forma de cambiar la existencia (RN13)
router.post('/movimientos', function (req, res) {
  const b = req.body || {};
  const producto = datos.productos.find(function (p) { return p.id === Number(b.productoId); });
  const motivo = datos.motivos.find(function (m) { return m.id === Number(b.motivoId); });
  const cantidad = Number(b.cantidad);
  if (!producto) { return responder(res, 400, false, 'El producto no existe.'); }
  if (!motivo) { return responder(res, 400, false, 'El motivo no existe.'); }
  if (!Number.isInteger(cantidad) || cantidad <= 0) { return responder(res, 400, false, 'La cantidad debe ser un entero mayor a 0.'); }
  if (!producto.activo) { return responder(res, 409, false, 'El producto está inactivo.'); }
  if (motivo.tipo === 'SALIDA') {
    if (cantidad > producto.existencia) {
      return responder(res, 409, false, 'La salida supera la existencia disponible (' + producto.existencia + ').');
    }
    producto.existencia -= cantidad;
  } else {
    producto.existencia += cantidad;
  }
  const mov = {
    id: siguienteId(datos.movimientos), fecha: new Date().toISOString(), productoId: producto.id,
    productoNombre: producto.nombre, motivoNombre: motivo.nombre, tipo: motivo.tipo,
    cantidad: cantidad, usuario: req.sesion.usuario,
  };
  datos.movimientos.unshift(mov);
  return res.status(201).json(mov);
});

// ---------- Proveedores ----------
router.get('/proveedores', function (req, res) { return res.json(datos.proveedores); });

router.post('/proveedores', exigirAdmin, function (req, res) {
  const error = validarProveedor(req.body);
  if (error) { return responder(res, 400, false, error); }
  const b = req.body;
  const nuevo = { id: siguienteId(datos.proveedores), nombre: b.nombre.trim(), telefono: String(b.telefono), correo: b.correo };
  datos.proveedores.push(nuevo);
  return res.status(201).json(nuevo);
});

router.put('/proveedores/:id', exigirAdmin, function (req, res) {
  const p = datos.proveedores.find(function (x) { return x.id === Number(req.params.id); });
  if (!p) { return responder(res, 404, false, 'Proveedor no encontrado.'); }
  const error = validarProveedor(req.body);
  if (error) { return responder(res, 400, false, error); }
  Object.assign(p, { nombre: req.body.nombre.trim(), telefono: String(req.body.telefono), correo: req.body.correo });
  return res.json(p);
});

router.delete('/proveedores/:id', exigirAdmin, function (req, res) {
  const p = datos.proveedores.find(function (x) { return x.id === Number(req.params.id); });
  if (!p) { return responder(res, 404, false, 'Proveedor no encontrado.'); }
  datos.proveedores = datos.proveedores.filter(function (x) { return x.id !== p.id; });
  return responder(res, 200, true, 'Proveedor eliminado.');
});

module.exports = router;
