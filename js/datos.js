/* datos.js - Datos de demostración del proyecto y su almacenamiento en el navegador. */
(function () {
  'use strict';

  var categorias = ['Cuadernos', 'Lapiceros', 'Lápices', 'Colores', 'Marcadores',
    'Hojas', 'Carpetas', 'Borradores', 'Sacapuntas', 'Material de oficina']
    .map(function (n, i) { return { id: i + 1, nombre: n }; });

  var proveedores = [
    { id: 1, nombre: 'Distribuidora Escolar (demo)', telefono: '3000000001', correo: 'ventas@escolar-demo.test', activo: true },
    { id: 2, nombre: 'Papeles y Útiles (demo)', telefono: '3000000002', correo: '', activo: true },
    { id: 3, nombre: 'Importadora de Oficina (demo)', telefono: '', correo: 'pedidos@oficina-demo.test', activo: true }
  ];

  var motivos = [
    { id: 1, nombre: 'Inventario inicial', tipo: 'ENTRADA', exigeObs: false },
    { id: 2, nombre: 'Compra', tipo: 'ENTRADA', exigeObs: false },
    { id: 3, nombre: 'Devolución', tipo: 'ENTRADA', exigeObs: false },
    { id: 4, nombre: 'Ajuste de entrada', tipo: 'ENTRADA', exigeObs: true },
    { id: 5, nombre: 'Venta', tipo: 'SALIDA', exigeObs: false },
    { id: 6, nombre: 'Daño o pérdida', tipo: 'SALIDA', exigeObs: false },
    { id: 7, nombre: 'Uso interno', tipo: 'SALIDA', exigeObs: false },
    { id: 8, nombre: 'Ajuste de salida', tipo: 'SALIDA', exigeObs: true }
  ];

  // [código, nombre, id categoría, id proveedor principal, precio compra, precio venta, stock mínimo]
  var filas = [
    ['CUA-001', 'Cuaderno cuadriculado 100 hojas', 1, 1, 3200, 4500, 10],
    ['CUA-002', 'Cuaderno rayado 50 hojas', 1, 1, 1800, 2800, 15],
    ['LAP-001', 'Lapicero azul punta media', 2, 2, 700, 1200, 30],
    ['LAP-002', 'Lapicero negro punta fina', 2, 2, 800, 1300, 30],
    ['LPZ-001', 'Lápiz negro HB', 3, 2, 500, 900, 20],
    ['COL-001', 'Caja de colores x12', 4, 3, 4500, 7000, 8],
    ['MAR-001', 'Marcador permanente negro', 5, 3, 1800, 2800, 10],
    ['HOJ-001', 'Resma carta 500 hojas', 6, 1, 14500, 18000, 5],
    ['CAR-001', 'Carpeta plástica oficio', 7, 1, 1500, 2500, 10],
    ['BOR-001', 'Borrador de nata', 8, 2, 300, 600, 25],
    ['SAC-001', 'Sacapuntas metálico', 9, 3, 400, 800, 20],
    ['OFI-001', 'Cinta pegante transparente', 10, null, 1200, 2000, 10],
    ['COR-001', 'Corrector líquido', 10, 3, 2500, 4000, 5]
  ];
  var productos = filas.map(function (f, i) {
    return { id: i + 1, codigo: f[0], nombre: f[1], idCategoria: f[2], idProveedor: f[3],
      precioCompra: f[4], precioVenta: f[5], stockMinimo: f[6], existencia: 0, activo: true };
  });

  var movimientos = [];
  var ahora = Date.now();
  function mover(dias, hora, codigo, motivo, cantidad, idProveedor, obs) {
    var p = productos.filter(function (x) { return x.codigo === codigo; })[0];
    var m = motivos.filter(function (x) { return x.nombre === motivo; })[0];
    var f = new Date(ahora - dias * 86400000); f.setHours(hora, 0, 0, 0);
    movimientos.push({ id: movimientos.length + 1, idProducto: p.id, idMotivo: m.id, cantidad: cantidad,
      idProveedor: idProveedor || null, fecha: f.getTime(), observacion: obs || '',
      usuario: (m.nombre === 'Venta' || m.nombre === 'Devolución') ? 'Empleado (demo)' : 'Administrador (demo)' });
    p.existencia += (m.tipo === 'ENTRADA' ? cantidad : -cantidad);
  }

  [40, 60, 100, 100, 80, 30, 40, 25, 50, 60, 50, 30, 12].forEach(function (c, i) {
    mover(30, 9, productos[i].codigo, 'Inventario inicial', c);
  });
  mover(20, 10, 'CUA-001', 'Venta', 15); mover(20, 11, 'LAP-001', 'Venta', 40);
  mover(20, 12, 'MAR-001', 'Venta', 22); mover(20, 15, 'COL-001', 'Venta', 12);
  mover(14, 9, 'CUA-001', 'Compra', 20, 1); mover(14, 9, 'HOJ-001', 'Compra', 10, 1);
  mover(10, 10, 'LAP-001', 'Venta', 30); mover(10, 11, 'MAR-001', 'Venta', 10);
  mover(10, 12, 'COL-001', 'Venta', 10); mover(10, 14, 'CUA-002', 'Venta', 20);
  mover(10, 16, 'LPZ-001', 'Venta', 30); mover(8, 10, 'COR-001', 'Venta', 12);
  mover(5, 9, 'BOR-001', 'Daño o pérdida', 5, null, 'Se rompieron al desempacar');
  mover(5, 10, 'HOJ-001', 'Uso interno', 3);
  mover(5, 11, 'SAC-001', 'Ajuste de salida', 2, null, 'Conteo físico: faltaban 2 unidades');
  mover(2, 10, 'LAP-001', 'Venta', 5); mover(2, 11, 'CUA-001', 'Devolución', 2);

  var DATOS = { categorias: categorias, proveedores: proveedores, motivos: motivos,
    productos: productos, movimientos: movimientos };

  /* Persistencia: los datos se guardan en el navegador (localStorage) para que no se
     pierdan al recargar. Si el navegador no lo permite, la aplicación sigue funcionando
     con los datos en memoria. */
  var CLAVE = 'papeleria-frontend-v1';
  var COLECCIONES = ['categorias', 'proveedores', 'productos', 'movimientos'];

  DATOS.guardar = function () {
    try {
      var copia = {};
      COLECCIONES.forEach(function (c) { copia[c] = DATOS[c]; });
      window.localStorage.setItem(CLAVE, JSON.stringify(copia));
      return true;
    } catch (e) { return false; }
  };
  DATOS.restablecer = function () {
    try { window.localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
  };
  (function cargar() {
    try {
      var texto = window.localStorage.getItem(CLAVE);
      if (!texto) { return; }
      var guardado = JSON.parse(texto);
      var valido = COLECCIONES.every(function (c) { return Array.isArray(guardado[c]); });
      if (!valido) { return; }
      COLECCIONES.forEach(function (c) { DATOS[c].splice(0, DATOS[c].length); guardado[c].forEach(function (f) { DATOS[c].push(f); }); });
    } catch (e) { /* datos dañados: se usan los de demostración */ }
  })();

  window.DATOS = DATOS;
})();
