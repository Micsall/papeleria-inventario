/* pruebas.js - Pruebas automáticas de la API. Ejecutar con: npm test
   Levanta el servidor en un puerto libre, llama a los servicios y verifica las respuestas. */
'use strict';

const app = require('./server');

let fallos = 0;
function verificar(descripcion, condicion) {
  console.log((condicion ? 'OK    ' : 'FALLA ') + descripcion);
  if (!condicion) { fallos++; }
}

async function main() {
  const servidor = app.listen(0);
  const base = 'http://localhost:' + servidor.address().port + '/api';

  // Llama a la API y devuelve { estado, cuerpo }
  async function llamar(metodo, ruta, cuerpo, token) {
    const r = await fetch(base + ruta, {
      method: metodo,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    return { estado: r.status, cuerpo: await r.json() };
  }

  // Autenticación
  let r = await llamar('POST', '/registro', { usuario: 'michel01', contrasena: 'Clave123' });
  verificar('Registro correcto responde 201', r.estado === 201);
  r = await llamar('POST', '/registro', { usuario: 'michel01', contrasena: 'Clave123' });
  verificar('Registro repetido responde 409', r.estado === 409);
  r = await llamar('POST', '/registro', { usuario: 'ab', contrasena: '1' });
  verificar('Registro con datos inválidos responde 400', r.estado === 400);
  r = await llamar('POST', '/login', { usuario: 'admin', contrasena: 'mala' });
  verificar('Login incorrecto responde 401', r.estado === 401);
  r = await llamar('POST', '/login', { usuario: 'admin', contrasena: 'admin123' });
  verificar('Login correcto responde 200 con token', r.estado === 200 && r.cuerpo.token);
  const admin = r.cuerpo.token;
  r = await llamar('POST', '/login', { usuario: 'empleado', contrasena: 'emp123' });
  const empleado = r.cuerpo.token;

  // Protección
  r = await llamar('GET', '/productos');
  verificar('Productos sin token responde 401', r.estado === 401);

  // Productos
  r = await llamar('GET', '/productos?stockBajo=true', null, admin);
  verificar('Filtro de stock bajo devuelve 2 productos', r.cuerpo.length === 2);
  r = await llamar('GET', '/productos?q=lapi', null, admin);
  verificar('Búsqueda por texto devuelve 1 producto', r.cuerpo.length === 1);
  r = await llamar('POST', '/productos', { codigo: 'BOR-100', nombre: 'Borrador', categoriaId: 5, precio: 1500, stockMinimo: 5 }, admin);
  verificar('Crear producto responde 201 con existencia 0', r.estado === 201 && r.cuerpo.existencia === 0);
  const nuevoId = r.cuerpo.id;
  r = await llamar('POST', '/productos', { codigo: 'bor-100', nombre: 'Otro', categoriaId: 5, precio: 1, stockMinimo: 1 }, admin);
  verificar('Código repetido responde 409', r.estado === 409);
  r = await llamar('POST', '/productos', { codigo: '', nombre: '', categoriaId: 99, precio: 0, stockMinimo: -1 }, admin);
  verificar('Producto inválido responde 400', r.estado === 400);
  r = await llamar('PUT', '/productos/2', { codigo: 'ESC-001', nombre: 'Lapicero azul', categoriaId: 2, precio: 1200, stockMinimo: 20, activo: false }, admin);
  verificar('RN10: inactivar con existencia responde 409', r.estado === 409);

  // Movimientos
  r = await llamar('POST', '/movimientos', { productoId: 2, motivoId: 1, cantidad: 30 }, empleado);
  verificar('Entrada registrada responde 201', r.estado === 201);
  r = await llamar('GET', '/productos/2', null, admin);
  verificar('RN13: la existencia subió a 38', r.cuerpo.existencia === 38);
  r = await llamar('POST', '/movimientos', { productoId: 2, motivoId: 3, cantidad: 999 }, empleado);
  verificar('Salida mayor a la existencia responde 409', r.estado === 409);

  // Permisos por rol
  r = await llamar('DELETE', '/productos/' + nuevoId, null, empleado);
  verificar('Empleado no puede eliminar (403)', r.estado === 403);
  r = await llamar('DELETE', '/productos/' + nuevoId, null, admin);
  verificar('Administrador elimina producto sin existencia (200)', r.estado === 200);

  // Proveedores
  r = await llamar('POST', '/proveedores', { nombre: 'Prueba', telefono: '3001112233', correo: 'a@b.co' }, empleado);
  verificar('Empleado no puede crear proveedores (403)', r.estado === 403);
  r = await llamar('POST', '/proveedores', { nombre: 'Prueba', telefono: '3001112233', correo: 'a@b.co' }, admin);
  verificar('Administrador crea proveedor (201)', r.estado === 201);
  r = await llamar('POST', '/proveedores', { nombre: 'X', telefono: '12', correo: 'mal' }, admin);
  verificar('Proveedor inválido responde 400', r.estado === 400);

  servidor.close();
  console.log(fallos === 0 ? '\nTodas las pruebas pasaron.' : '\nPruebas con fallos: ' + fallos);
  process.exit(fallos === 0 ? 0 : 1);
}

main();
