/* datos.js - Datos en memoria que representan la base de datos papeleria_inventario. */
'use strict';

const bcrypt = require('bcryptjs');

const datos = {
  // Contraseñas cifradas con bcrypt (usuarios de prueba: admin/admin123, empleado/emp123)
  usuarios: [
    { usuario: 'admin', clave: bcrypt.hashSync('admin123', 8), nombre: 'Administrador', rol: 'ADMIN' },
    { usuario: 'empleado', clave: bcrypt.hashSync('emp123', 8), nombre: 'Empleado de ventas', rol: 'EMPLEADO' },
  ],
  categorias: [
    { id: 1, nombre: 'Cuadernos' }, { id: 2, nombre: 'Escritura' }, { id: 3, nombre: 'Papel' },
    { id: 4, nombre: 'Arte' }, { id: 5, nombre: 'Oficina' },
  ],
  motivos: [
    { id: 1, nombre: 'Compra a proveedor', tipo: 'ENTRADA' },
    { id: 2, nombre: 'Devolución de cliente', tipo: 'ENTRADA' },
    { id: 3, nombre: 'Venta', tipo: 'SALIDA' },
    { id: 4, nombre: 'Merma o daño', tipo: 'SALIDA' },
  ],
  productos: [
    { id: 1, codigo: 'CUA-001', nombre: 'Cuaderno cuadriculado 100 hojas', categoriaId: 1, precio: 6500, existencia: 40, stockMinimo: 10, activo: true },
    { id: 2, codigo: 'ESC-001', nombre: 'Lapicero azul', categoriaId: 2, precio: 1200, existencia: 8, stockMinimo: 20, activo: true },
    { id: 3, codigo: 'PAP-001', nombre: 'Resma papel carta', categoriaId: 3, precio: 18500, existencia: 15, stockMinimo: 5, activo: true },
    { id: 4, codigo: 'ART-001', nombre: 'Colores x12', categoriaId: 4, precio: 9800, existencia: 0, stockMinimo: 6, activo: false },
    { id: 5, codigo: 'OFI-001', nombre: 'Pegante en barra', categoriaId: 5, precio: 3200, existencia: 4, stockMinimo: 10, activo: true },
  ],
  proveedores: [
    { id: 1, nombre: 'Distribuidora Papel Norte', telefono: '3001234567', correo: 'ventas@papelnorte.com' },
    { id: 2, nombre: 'Útiles y Más S.A.S.', telefono: '3109876543', correo: 'contacto@utilesymas.com' },
  ],
  movimientos: [],
};

// Devuelve el siguiente id disponible de una lista.
function siguienteId(lista) {
  return lista.reduce(function (mayor, x) { return Math.max(mayor, x.id); }, 0) + 1;
}

module.exports = { datos, siguienteId };
