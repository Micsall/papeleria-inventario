/* app.js - Navegación y pantallas de la interfaz.
   Pantallas: Panel, Productos, Nuevo producto (y Editar), Registrar movimiento,
   Historial, Categorías, Proveedores y Reportes. */
(function () {
  'use strict';

  var D = window.DATOS;
  var vista = document.getElementById('vista');
  var titulo = document.getElementById('titulo');
  var contenido = document.getElementById('contenido');
  var avisos = document.getElementById('avisos');
  var dialogo = document.getElementById('dialogo');

  /* ---------- Utilidades ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v === null || v === undefined) { return; }
      if (k === 'class') { el.className = v; }
      else if (k.indexOf('on') === 0) { el.addEventListener(k.slice(2), v); }
      else if (v === true) { el.setAttribute(k, ''); }
      else { el.setAttribute(k, v); }
    });
    for (var i = 2; i < arguments.length; i++) { agregar(el, arguments[i]); }
    return el;
  }
  function agregar(el, hijo) {
    if (hijo === null || hijo === undefined || hijo === false) { return; }
    if (Array.isArray(hijo)) { hijo.forEach(function (x) { agregar(el, x); }); return; }
    el.appendChild(typeof hijo === 'object' ? hijo : document.createTextNode(String(hijo)));
  }
  function buscar(lista, id) { return lista.filter(function (x) { return x.id === id; })[0]; }
  function siguienteId(lista) { return lista.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; }
  function nombreCategoria(id) { var c = buscar(D.categorias, id); return c ? c.nombre : '-'; }
  function stockBajo(p) { return p.activo && p.existencia <= p.stockMinimo; } // RN03
  function dinero(n) { return '$ ' + Number(n).toLocaleString('es-CO'); }
  function sinTildes(t) { return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function fechaRelativa(ms) {
    var dias = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(ms).setHours(0, 0, 0, 0)) / 86400000);
    return dias <= 0 ? 'Hoy' : dias === 1 ? 'Ayer' : 'Hace ' + dias + ' días';
  }
  function fechaCompleta(ms) {
    var f = new Date(ms), p = function (n) { return String(n).padStart(2, '0'); };
    return p(f.getDate()) + '/' + p(f.getMonth() + 1) + '/' + f.getFullYear() + ' ' + p(f.getHours()) + ':' + p(f.getMinutes());
  }

  function aviso(texto, tipo) {
    var a = h('div', { class: 'aviso aviso--' + (tipo || 'exito') }, texto);
    avisos.appendChild(a);
    D.guardar(); // cada acción exitosa o rechazada pasa por aquí: se guarda el estado actual
    setTimeout(function () { a.remove(); }, 6000);
  }

  /* ---------- Diálogos (ventanas modales) ---------- */
  function cerrarDialogo() { if (dialogo.open) { dialogo.close(); } dialogo.replaceChildren(); }
  function abrirDialogo(nodo) {
    dialogo.replaceChildren(h('div', { class: 'dialogo__cuerpo' }, nodo));
    dialogo.showModal();
  }
  dialogo.addEventListener('cancel', function () { dialogo.replaceChildren(); });
  function confirmar(tituloTxt, texto, textoBoton, alAceptar, peligro) {
    abrirDialogo([
      h('h2', {}, tituloTxt), h('p', {}, texto),
      h('div', { class: 'acciones-form' },
        h('button', { type: 'button', class: 'btn' + (peligro ? ' btn--peligro' : ''), onclick: function () { cerrarDialogo(); alAceptar(); } }, textoBoton),
        h('button', { type: 'button', class: 'btn btn--secundario', onclick: cerrarDialogo, autofocus: true }, 'Cancelar'))
    ]);
  }

  /* ---------- Campos de formulario con validación ---------- */
  var errores;
  function campo(id, etiqueta, control, opciones) {
    opciones = opciones || {};
    var cont = h('div', { class: 'fila-campo' },
      h('label', { for: id }, etiqueta, opciones.obligatorio ? h('span', { class: 'obligatorio', 'aria-hidden': 'true' }, '*') : null,
        opciones.obligatorio ? h('span', { class: 'sr', style: 'position:absolute;left:-999px' }, ' (obligatorio)') : null),
      h('div', {}, control,
        opciones.ayuda ? h('span', { class: 'ayuda', id: id + '-ayuda' }, opciones.ayuda) : null,
        h('span', { class: 'error', id: id + '-error', hidden: true })));
    return cont;
  }
  function ponerError(id, texto) {
    var c = document.getElementById(id), e = document.getElementById(id + '-error');
    if (!c || !e) { return; }
    e.textContent = texto; e.hidden = !texto;
    c.classList.toggle('invalido', !!texto);
    if (texto) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', id + '-error'); }
    else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); }
  }
  function limpiarErrores(ids) { ids.forEach(function (i) { ponerError(i, ''); }); }
  function mostrarErrores(lista, contenedor) {
    // lista: [{id, msg}]. Resumen arriba del formulario y foco en el primer campo con error.
    var previo = contenedor.querySelector('.resumen-errores'); if (previo) { previo.remove(); }
    lista.forEach(function (e) { ponerError(e.id, e.msg); });
    if (!lista.length) { return; }
    var r = h('div', { class: 'resumen-errores', role: 'alert' }, 'Revisa los campos marcados: ' + lista.length + (lista.length === 1 ? ' error.' : ' errores.'));
    contenedor.insertBefore(r, contenedor.firstChild);
    document.getElementById(lista[0].id).focus();
  }
  function opcion(valor, texto, sel) { return h('option', { value: valor, selected: sel }, texto); }

  /* ---------- Tablas ---------- */
  function tabla(columnas, filas, opts) {
    opts = opts || {};
    return h('div', { class: 'tabla-caption tabla-caja' },
      h('table', { 'aria-label': opts.nombre },
        h('thead', {}, h('tr', {}, columnas.map(function (c) { return h('th', { scope: 'col', class: c.num ? 'num' : '' }, c.t); }))),
        h('tbody', {}, filas),
        opts.pie || null));
  }
  function vacio(texto) { return h('p', { class: 'vacio' }, texto); }

  /* ======================================================================
     PANTALLAS
     ====================================================================== */
  var P = {};

  /* ---- Panel (RF10, RF11) ---- */
  P.panel = function () {
    var activos = D.productos.filter(function (p) { return p.activo; });
    var bajos = activos.filter(stockBajo);
    vista.appendChild(h('div', { class: 'tarjetas' },
      h('div', { class: 'tarjeta' }, h('div', { class: 'tarjeta__titulo' }, 'Productos activos'), h('div', { class: 'tarjeta__valor' }, activos.length)),
      h('div', { class: 'tarjeta' }, h('div', { class: 'tarjeta__titulo' }, 'Productos con stock bajo'), h('div', { class: 'tarjeta__valor tarjeta__valor--alerta' }, bajos.length))));
    vista.appendChild(h('h2', {}, 'Alerta de stock bajo'));
    if (!bajos.length) { vista.appendChild(vacio('Ningún producto está en o por debajo de su stock mínimo.')); return; }
    vista.appendChild(tabla(
      [{ t: 'Código' }, { t: 'Producto' }, { t: 'Existencia', num: true }, { t: 'Stock mínimo', num: true }, { t: 'Estado' }],
      bajos.map(function (p) {
        return h('tr', {}, h('td', {}, p.codigo), h('td', {}, p.nombre), h('td', { class: 'num' }, p.existencia),
          h('td', { class: 'num' }, p.stockMinimo), h('td', { class: 'stock-bajo' }, 'Stock bajo'));
      }), { nombre: 'Productos con stock bajo' }));
  };

  /* ---- Productos (RF01-RF04, RF10) ---- */
  P.productos = function () {
    var buscador = h('input', { type: 'search', id: 'f-buscar', placeholder: 'Buscar por código o nombre', 'aria-label': 'Buscar por código o nombre' });
    var filtro = h('select', { id: 'f-categoria', 'aria-label': 'Filtrar por categoría' },
      opcion('', 'Todas las categorías'), D.categorias.map(function (c) { return opcion(c.id, c.nombre); }));
    var zona = h('div', { 'aria-live': 'polite' });
    vista.appendChild(h('div', { class: 'barra' }, buscador, filtro,
      h('a', { class: 'btn espacio', href: '#/productos/nuevo' }, 'Nuevo producto')));
    vista.appendChild(zona);

    function pintar() {
      var q = sinTildes(buscador.value.trim()), cat = filtro.value;
      var lista = D.productos.filter(function (p) {
        return (!cat || String(p.idCategoria) === cat) && (!q || sinTildes(p.codigo + ' ' + p.nombre).indexOf(q) !== -1);
      });
      zona.replaceChildren();
      if (!lista.length) { zona.appendChild(vacio('No hay productos que coincidan con la búsqueda.')); return; }
      zona.appendChild(tabla(
        [{ t: 'Código' }, { t: 'Producto' }, { t: 'Categoría' }, { t: 'Existencia', num: true }, { t: 'Stock mínimo', num: true }, { t: 'Estado' }, { t: 'Acciones' }],
        lista.map(function (p) {
          return h('tr', { class: p.activo ? '' : 'inactivo' },
            h('td', {}, p.codigo), h('td', {}, p.nombre), h('td', {}, nombreCategoria(p.idCategoria)),
            h('td', { class: 'num' }, stockBajo(p) ? h('span', { class: 'stock-bajo' }, p.existencia + ' (stock bajo)') : p.existencia),
            h('td', { class: 'num' }, p.stockMinimo), h('td', {}, p.activo ? 'Activo' : 'Inactivo'),
            h('td', {},
              h('a', { class: 'btn-enlace', href: '#/productos/editar/' + p.id, 'aria-label': 'Editar ' + p.nombre }, 'Editar'),
              p.activo
                ? h('button', { type: 'button', class: 'btn-enlace', 'aria-label': 'Desactivar ' + p.nombre, onclick: function () { desactivarProducto(p, pintar); } }, 'Desactivar')
                : h('button', { type: 'button', class: 'btn-enlace', 'aria-label': 'Activar ' + p.nombre, onclick: function () { p.activo = true; aviso('Producto activado: ' + p.codigo + '.'); pintar(); } }, 'Activar')));
        }), { nombre: 'Listado de productos' }));
      zona.appendChild(h('p', { class: 'nota' }, lista.length + ' de ' + D.productos.length + ' productos.'));
    }
    buscador.addEventListener('input', pintar); filtro.addEventListener('change', pintar);
    pintar();
  };

  function desactivarProducto(p, repintar) {
    if (p.existencia > 0) { // RN08: solo se desactiva con existencia 0
      abrirDialogo([h('h2', {}, 'No se puede desactivar'),
        h('p', {}, p.nombre + ' todavía tiene ' + p.existencia + ' unidades. Primero registra una salida que deje la existencia en 0.'),
        h('div', { class: 'acciones-form' },
          h('a', { class: 'btn', href: '#/registrar?producto=' + p.id + '&tipo=SALIDA', onclick: cerrarDialogo }, 'Ir a registrar salida'),
          h('button', { type: 'button', class: 'btn btn--secundario', onclick: cerrarDialogo, autofocus: true }, 'Cerrar'))]);
      return;
    }
    confirmar('Desactivar producto', '¿Desactivar ' + p.codigo + ' - ' + p.nombre + '? Podrás activarlo de nuevo cuando quieras.', 'Desactivar',
      function () { p.activo = false; aviso('Producto desactivado: ' + p.codigo + '.'); repintar(); });
  }

  /* ---- Nuevo producto / Editar (RF01, RF03) ---- */
  P.nuevo = function (idEditar) {
    var p = idEditar ? buscar(D.productos, idEditar) : null;
    if (idEditar && !p) { vista.appendChild(vacio('El producto no existe.')); return; }
    if (p) { titulo.textContent = 'Editar producto'; }
    var form = h('form', { class: 'formulario', novalidate: true });
    var codigo = h('input', { type: 'text', id: 'codigo', placeholder: 'Ejemplo: CUA-003', maxlength: '20', autocomplete: 'off', value: p ? p.codigo : '', readonly: !!p });
    var nombre = h('input', { type: 'text', id: 'nombre', placeholder: 'Nombre del producto', maxlength: '80', value: p ? p.nombre : '' });
    var cat = h('select', { id: 'categoria' }, opcion('', 'Seleccione una categoría'),
      D.categorias.map(function (c) { return opcion(c.id, c.nombre, p && p.idCategoria === c.id); }));
    var prov = h('select', { id: 'proveedor' }, opcion('', 'Opcional: seleccione un proveedor'),
      D.proveedores.filter(function (x) { return x.activo || (p && p.idProveedor === x.id); })
        .map(function (x) { return opcion(x.id, x.nombre, p && p.idProveedor === x.id); }));
    var pc = h('input', { type: 'number', id: 'compra', min: '0', step: '1', inputmode: 'numeric', placeholder: 'Precio de compra en pesos', value: p ? p.precioCompra : '' });
    var pv = h('input', { type: 'number', id: 'venta', min: '0', step: '1', inputmode: 'numeric', placeholder: 'Precio de venta en pesos', value: p ? p.precioVenta : '' });
    var sm = h('input', { type: 'number', id: 'minimo', min: '0', step: '1', inputmode: 'numeric', placeholder: 'Cantidad mínima en inventario', value: p ? p.stockMinimo : '' });
    var ids = ['codigo', 'nombre', 'categoria', 'compra', 'venta', 'minimo'];

    form.appendChild(campo('codigo', 'Código', codigo, { obligatorio: true, ayuda: p ? 'El código no se puede cambiar.' : 'Letras, números y guion. Debe ser único.' }));
    form.appendChild(campo('nombre', 'Nombre', nombre, { obligatorio: true }));
    form.appendChild(campo('categoria', 'Categoría', cat, { obligatorio: true }));
    form.appendChild(campo('proveedor', 'Proveedor principal', prov));
    form.appendChild(campo('compra', 'Precio de compra', pc, { obligatorio: true }));
    form.appendChild(campo('venta', 'Precio de venta', pv, { obligatorio: true }));
    form.appendChild(campo('minimo', 'Stock mínimo', sm, { obligatorio: true }));
    form.appendChild(h('p', { class: 'nota' }, p
      ? 'Existencia actual: ' + p.existencia + '. La existencia solo cambia con movimientos de inventario.'
      : 'La existencia inicia en 0 y solo cambia con movimientos de inventario.'));
    form.appendChild(h('div', { class: 'acciones-form' },
      h('button', { type: 'submit', class: 'btn' }, 'Guardar'),
      h('a', { class: 'btn btn--secundario', href: '#/productos' }, 'Cancelar')));
    vista.appendChild(form);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = [], cod = codigo.value.trim().toUpperCase(), nom = nombre.value.trim();
      if (!cod) { err.push({ id: 'codigo', msg: 'Escribe el código del producto.' }); }
      else if (!/^[A-Z0-9-]+$/.test(cod)) { err.push({ id: 'codigo', msg: 'Usa solo letras, números y guion.' }); }
      else if (!p && D.productos.some(function (x) { return x.codigo === cod; })) { err.push({ id: 'codigo', msg: 'Ya existe un producto con ese código.' }); }
      if (!nom) { err.push({ id: 'nombre', msg: 'Escribe el nombre del producto.' }); }
      if (!cat.value) { err.push({ id: 'categoria', msg: 'Selecciona una categoría.' }); }
      function dinero0(el, id, nombreCampo) {
        if (el.value === '') { err.push({ id: id, msg: 'Escribe el ' + nombreCampo + '.' }); }
        else if (!(Number(el.value) >= 0)) { err.push({ id: id, msg: 'El ' + nombreCampo + ' no puede ser negativo.' }); }
      }
      dinero0(pc, 'compra', 'precio de compra'); dinero0(pv, 'venta', 'precio de venta');
      if (sm.value === '') { err.push({ id: 'minimo', msg: 'Escribe el stock mínimo.' }); }
      else if (!/^\d+$/.test(sm.value)) { err.push({ id: 'minimo', msg: 'El stock mínimo debe ser un número entero de 0 en adelante.' }); }
      limpiarErrores(ids); mostrarErrores(err, form);
      if (err.length) { return; }
      var datos = { nombre: nom, idCategoria: Number(cat.value), idProveedor: prov.value ? Number(prov.value) : null,
        precioCompra: Number(pc.value), precioVenta: Number(pv.value), stockMinimo: Number(sm.value) };
      if (p) { Object.assign(p, datos); aviso('Producto actualizado: ' + p.codigo + '.'); }
      else { D.productos.push(Object.assign({ id: siguienteId(D.productos), codigo: cod, existencia: 0, activo: true }, datos)); aviso('Producto creado: ' + cod + ' (existencia 0).'); }
      location.hash = '#/productos';
    });
  };

  /* ---- Registrar movimiento (RF07, RF08) ---- */
  P.registrar = function (params) {
    var form = h('form', { class: 'formulario', novalidate: true });
    var tipo = h('select', { id: 'tipo' }, opcion('', 'Entrada o salida'), opcion('ENTRADA', 'Entrada', params.tipo === 'ENTRADA'), opcion('SALIDA', 'Salida', params.tipo === 'SALIDA'));
    var producto = h('select', { id: 'producto' }, opcion('', 'Seleccione un producto'),
      D.productos.filter(function (p) { return p.activo; }).map(function (p) { return opcion(p.id, p.codigo + ' - ' + p.nombre, String(p.id) === params.producto); }));
    var motivo = h('select', { id: 'motivo' });
    var cantidad = h('input', { type: 'number', id: 'cantidad', min: '1', step: '1', inputmode: 'numeric', placeholder: 'Cantidad (número entero)' });
    var proveedor = h('select', { id: 'proveedor' }, opcion('', 'Opcional: solo en entradas'),
      D.proveedores.filter(function (x) { return x.activo; }).map(function (x) { return opcion(x.id, x.nombre); }));
    var obs = h('textarea', { id: 'observacion', maxlength: '200', placeholder: 'Obligatoria en los ajustes' });
    var ayudaStock = h('span', { class: 'ayuda', id: 'producto-info' });
    var ids = ['tipo', 'producto', 'motivo', 'cantidad', 'proveedor', 'observacion'];

    form.appendChild(campo('tipo', 'Tipo de movimiento', tipo, { obligatorio: true }));
    var filaProd = campo('producto', 'Producto', producto, { obligatorio: true });
    filaProd.lastChild.insertBefore(ayudaStock, filaProd.lastChild.querySelector('.error'));
    form.appendChild(filaProd);
    form.appendChild(campo('motivo', 'Motivo', motivo, { obligatorio: true }));
    form.appendChild(campo('cantidad', 'Cantidad', cantidad, { obligatorio: true }));
    form.appendChild(campo('proveedor', 'Proveedor', proveedor, { ayuda: 'Solo se puede indicar en las entradas.' }));
    form.appendChild(campo('observacion', 'Observación', obs, { ayuda: 'Obligatoria en los motivos de ajuste.' }));
    form.appendChild(h('p', { class: 'nota' }, 'Las entradas suman a la existencia y las salidas restan. El proveedor solo aplica a entradas.'));
    form.appendChild(h('div', { class: 'acciones-form' },
      h('button', { type: 'submit', class: 'btn' }, 'Registrar'),
      h('a', { class: 'btn btn--secundario', href: '#/panel' }, 'Cancelar')));
    vista.appendChild(form);

    function actualizarMotivos() {
      var actual = motivo.value;
      motivo.replaceChildren(opcion('', tipo.value ? 'Seleccione un motivo' : 'Primero elija el tipo'));
      D.motivos.filter(function (m) { return m.tipo === tipo.value; })
        .forEach(function (m) { motivo.appendChild(opcion(m.id, m.nombre, String(m.id) === actual)); });
      var esEntrada = tipo.value === 'ENTRADA';
      proveedor.disabled = !esEntrada; if (!esEntrada) { proveedor.value = ''; }
    }
    function actualizarInfo() {
      var p = buscar(D.productos, Number(producto.value));
      ayudaStock.textContent = p ? 'Existencia actual: ' + p.existencia + ' (stock mínimo ' + p.stockMinimo + ').' : '';
    }
    tipo.addEventListener('change', actualizarMotivos); producto.addEventListener('change', actualizarInfo);
    actualizarMotivos(); actualizarInfo();

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = [], p = buscar(D.productos, Number(producto.value)), m = buscar(D.motivos, Number(motivo.value));
      var cant = cantidad.value;
      if (!tipo.value) { err.push({ id: 'tipo', msg: 'Elige si es una entrada o una salida.' }); }
      if (!p) { err.push({ id: 'producto', msg: 'Selecciona un producto.' }); }
      if (!m) { err.push({ id: 'motivo', msg: 'Selecciona un motivo.' }); }
      if (cant === '') { err.push({ id: 'cantidad', msg: 'Escribe la cantidad.' }); }
      else if (!/^\d+$/.test(cant) || Number(cant) < 1) { err.push({ id: 'cantidad', msg: 'La cantidad debe ser un número entero mayor que 0.' }); }
      else if (p && tipo.value === 'SALIDA' && Number(cant) > p.existencia) {
        err.push({ id: 'cantidad', msg: 'No hay suficiente existencia: hay ' + p.existencia + ' y se intenta sacar ' + cant + '.' }); // RN01
      }
      if (m && m.exigeObs && !obs.value.trim()) { err.push({ id: 'observacion', msg: 'Este motivo exige una observación.' }); } // RN06
      limpiarErrores(ids); mostrarErrores(err, form);
      if (err.length) { return; }
      D.movimientos.push({ id: siguienteId(D.movimientos), idProducto: p.id, idMotivo: m.id, cantidad: Number(cant),
        idProveedor: proveedor.value ? Number(proveedor.value) : null, fecha: Date.now(), observacion: obs.value.trim(), usuario: 'Administrador (demo)' });
      p.existencia += (m.tipo === 'ENTRADA' ? Number(cant) : -Number(cant)); // RN13: solo cambia por movimientos
      aviso('Movimiento registrado: ' + m.nombre + ' de ' + cant + ' × ' + p.codigo + '. Existencia nueva: ' + p.existencia + '.');
      location.hash = '#/historial';
    });
  };

  /* ---- Historial (RF09) ---- */
  P.historial = function () {
    var fProd = h('select', { id: 'h-producto', 'aria-label': 'Filtrar por producto' }, opcion('', 'Todos los productos'),
      D.productos.map(function (p) { return opcion(p.id, p.codigo + ' - ' + p.nombre); }));
    var fTipo = h('select', { id: 'h-tipo', 'aria-label': 'Filtrar por tipo' }, opcion('', 'Entradas y salidas'), opcion('ENTRADA', 'Solo entradas'), opcion('SALIDA', 'Solo salidas'));
    var zona = h('div', { 'aria-live': 'polite' });
    vista.appendChild(h('div', { class: 'barra' }, fProd, fTipo)); vista.appendChild(zona);
    function pintar() {
      var lista = D.movimientos.filter(function (m) {
        return (!fProd.value || String(m.idProducto) === fProd.value) && (!fTipo.value || buscar(D.motivos, m.idMotivo).tipo === fTipo.value);
      }).sort(function (a, b) { return b.fecha - a.fecha || b.id - a.id; });
      zona.replaceChildren();
      if (!lista.length) { zona.appendChild(vacio('No hay movimientos con esos filtros.')); return; }
      zona.appendChild(tabla([{ t: 'Fecha' }, { t: 'Producto' }, { t: 'Motivo' }, { t: 'Tipo' }, { t: 'Cantidad', num: true }, { t: 'Usuario' }, { t: 'Observación' }],
        lista.map(function (m) {
          var mo = buscar(D.motivos, m.idMotivo), pr = buscar(D.productos, m.idProducto);
          return h('tr', {}, h('td', { class: 'nw', title: fechaCompleta(m.fecha) }, fechaRelativa(m.fecha)), h('td', {}, pr.nombre), h('td', {}, mo.nombre),
            h('td', {}, mo.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'), h('td', { class: 'num' }, m.cantidad), h('td', { class: 'nw' }, m.usuario), h('td', {}, m.observacion || '-'));
        }), { nombre: 'Historial de movimientos' }));
    }
    fProd.addEventListener('change', pintar); fTipo.addEventListener('change', pintar); pintar();
  };

  /* ---- Categorías (RF05) ---- */
  P.categorias = function () {
    var zona = h('div', { 'aria-live': 'polite' });
    vista.appendChild(h('div', { class: 'barra' },
      h('button', { type: 'button', class: 'btn espacio', onclick: function () { dialogoCategoria(null, pintar); } }, 'Nueva categoría')));
    vista.appendChild(zona);
    function pintar() {
      zona.replaceChildren(tabla([{ t: 'Categoría' }, { t: 'Productos asociados', num: true }, { t: 'Acciones' }],
        D.categorias.map(function (c) {
          var n = D.productos.filter(function (p) { return p.idCategoria === c.id; }).length;
          return h('tr', {}, h('td', {}, c.nombre), h('td', { class: 'num' }, n),
            h('td', {}, h('button', { type: 'button', class: 'btn-enlace', 'aria-label': 'Editar ' + c.nombre, onclick: function () { dialogoCategoria(c, pintar); } }, 'Editar'),
              h('button', { type: 'button', class: 'btn-enlace', 'aria-label': 'Eliminar ' + c.nombre, onclick: function () { eliminarCategoria(c, n, pintar); } }, 'Eliminar')));
        }), { nombre: 'Listado de categorías' }));
    }
    pintar();
  };
  function dialogoCategoria(c, repintar) {
    var nombre = h('input', { type: 'text', id: 'c-nombre', maxlength: '40', value: c ? c.nombre : '', placeholder: 'Nombre de la categoría' });
    var form = h('form', { novalidate: true }, h('h2', {}, c ? 'Editar categoría' : 'Nueva categoría'),
      campo('c-nombre', 'Nombre', nombre, { obligatorio: true }),
      h('div', { class: 'acciones-form' }, h('button', { type: 'submit', class: 'btn' }, 'Guardar'),
        h('button', { type: 'button', class: 'btn btn--secundario', onclick: cerrarDialogo }, 'Cancelar')));
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = nombre.value.trim(), msg = '';
      if (!n) { msg = 'Escribe el nombre de la categoría.'; }
      else if (D.categorias.some(function (x) { return (!c || x.id !== c.id) && sinTildes(x.nombre) === sinTildes(n); })) { msg = 'Ya existe una categoría con ese nombre.'; }
      ponerError('c-nombre', msg); if (msg) { nombre.focus(); return; }
      if (c) { c.nombre = n; } else { D.categorias.push({ id: siguienteId(D.categorias), nombre: n }); }
      cerrarDialogo(); aviso('Categoría guardada: ' + n + '.'); repintar();
    });
    abrirDialogo(form); nombre.focus();
  }
  function eliminarCategoria(c, n, repintar) {
    if (n > 0) { abrirDialogo([h('h2', {}, 'No se puede eliminar'), h('p', {}, 'La categoría ' + c.nombre + ' tiene ' + n + ' producto(s) asociado(s). Cámbialos de categoría primero.'),
      h('button', { type: 'button', class: 'btn', onclick: cerrarDialogo, autofocus: true }, 'Cerrar')]); return; }
    confirmar('Eliminar categoría', '¿Eliminar la categoría ' + c.nombre + '? Esta acción no se puede deshacer.', 'Eliminar',
      function () { D.categorias.splice(D.categorias.indexOf(c), 1); aviso('Categoría eliminada.'); repintar(); }, true);
  }

  /* ---- Proveedores (RF06) ---- */
  P.proveedores = function () {
    var zona = h('div', { 'aria-live': 'polite' });
    vista.appendChild(h('div', { class: 'barra' },
      h('button', { type: 'button', class: 'btn espacio', onclick: function () { dialogoProveedor(null, pintar); } }, 'Nuevo proveedor')));
    vista.appendChild(zona);
    function pintar() {
      zona.replaceChildren(tabla([{ t: 'Nombre' }, { t: 'Teléfono' }, { t: 'Correo' }, { t: 'Estado' }, { t: 'Acciones' }],
        D.proveedores.map(function (x) {
          return h('tr', { class: x.activo ? '' : 'inactivo' }, h('td', {}, x.nombre), h('td', {}, x.telefono || '-'), h('td', {}, x.correo || 'Sin correo'),
            h('td', {}, x.activo ? 'Activo' : 'Inactivo'),
            h('td', {}, h('button', { type: 'button', class: 'btn-enlace', 'aria-label': 'Editar ' + x.nombre, onclick: function () { dialogoProveedor(x, pintar); } }, 'Editar'),
              h('button', { type: 'button', class: 'btn-enlace', 'aria-label': (x.activo ? 'Desactivar ' : 'Activar ') + x.nombre,
                onclick: function () { x.activo = !x.activo; aviso('Proveedor ' + (x.activo ? 'activado' : 'desactivado') + '.'); pintar(); } }, x.activo ? 'Desactivar' : 'Activar')));
        }), { nombre: 'Listado de proveedores' }));
    }
    pintar();
  };
  function dialogoProveedor(x, repintar) {
    var nombre = h('input', { type: 'text', id: 'v-nombre', maxlength: '80', value: x ? x.nombre : '', placeholder: 'Nombre del proveedor' });
    var tel = h('input', { type: 'tel', id: 'v-tel', maxlength: '15', value: x ? x.telefono : '', placeholder: 'Opcional: solo números' });
    var correo = h('input', { type: 'email', id: 'v-correo', maxlength: '80', value: x ? x.correo : '', placeholder: 'Opcional: nombre@dominio.com' });
    var form = h('form', { novalidate: true }, h('h2', {}, x ? 'Editar proveedor' : 'Nuevo proveedor'),
      campo('v-nombre', 'Nombre', nombre, { obligatorio: true }), campo('v-tel', 'Teléfono', tel), campo('v-correo', 'Correo', correo),
      h('div', { class: 'acciones-form' }, h('button', { type: 'submit', class: 'btn' }, 'Guardar'),
        h('button', { type: 'button', class: 'btn btn--secundario', onclick: cerrarDialogo }, 'Cancelar')));
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = [], n = nombre.value.trim(), t = tel.value.trim(), c = correo.value.trim();
      if (!n) { err.push({ id: 'v-nombre', msg: 'Escribe el nombre del proveedor.' }); }
      else if (D.proveedores.some(function (y) { return (!x || y.id !== x.id) && sinTildes(y.nombre) === sinTildes(n); })) { err.push({ id: 'v-nombre', msg: 'Ya existe un proveedor con ese nombre.' }); }
      if (t && !/^\d{7,15}$/.test(t)) { err.push({ id: 'v-tel', msg: 'El teléfono debe tener entre 7 y 15 números.' }); }
      if (c && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) { err.push({ id: 'v-correo', msg: 'Escribe un correo válido, por ejemplo nombre@dominio.com.' }); }
      limpiarErrores(['v-nombre', 'v-tel', 'v-correo']); err.forEach(function (e) { ponerError(e.id, e.msg); });
      if (err.length) { document.getElementById(err[0].id).focus(); return; }
      if (x) { x.nombre = n; x.telefono = t; x.correo = c; }
      else { D.proveedores.push({ id: siguienteId(D.proveedores), nombre: n, telefono: t, correo: c, activo: true }); }
      cerrarDialogo(); aviso('Proveedor guardado: ' + n + '.'); repintar();
    });
    abrirDialogo(form); nombre.focus();
  }

  /* ---- Reportes (RF12): existencias por categoría ---- */
  P.reportes = function () {
    vista.appendChild(h('h2', {}, 'Existencias por categoría'));
    var totalP = 0, totalU = 0;
    var filas = D.categorias.map(function (c) {
      var ps = D.productos.filter(function (p) { return p.idCategoria === c.id && p.activo; });
      var u = ps.reduce(function (s, p) { return s + p.existencia; }, 0);
      totalP += ps.length; totalU += u;
      return { c: c, n: ps.length, u: u };
    }).filter(function (f) { return f.n > 0; });
    vista.appendChild(tabla([{ t: 'Categoría' }, { t: 'Productos', num: true }, { t: 'Unidades en existencia', num: true }],
      filas.map(function (f) { return h('tr', {}, h('td', {}, f.c.nombre), h('td', { class: 'num' }, f.n), h('td', { class: 'num' }, f.u)); }),
      { nombre: 'Existencias por categoría',
        pie: h('tfoot', {}, h('tr', {}, h('td', {}, 'Total'), h('td', { class: 'num' }, totalP), h('td', { class: 'num' }, totalU))) }));
    vista.appendChild(h('p', { class: 'nota' }, 'Solo se cuentan los productos activos.'));
  };

  /* ======================================================================
     NAVEGACIÓN
     ====================================================================== */
  var TITULOS = { panel: 'Panel', productos: 'Productos', nuevo: 'Nuevo producto', registrar: 'Registrar movimiento',
    historial: 'Historial', categorias: 'Categorías', proveedores: 'Proveedores', reportes: 'Reportes' };

  function leerRuta() {
    var partes = (location.hash || '#/panel').slice(2).split('?');
    var seg = partes[0].split('/'), params = {};
    (partes[1] || '').split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) { params[a[0]] = decodeURIComponent(a[1] || ''); } });
    var clave = seg[0] || 'panel', id = null, menu = clave;
    if (clave === 'productos' && seg[1] === 'nuevo') { clave = 'nuevo'; menu = 'productos'; }
    else if (clave === 'productos' && seg[1] === 'editar') { clave = 'nuevo'; id = Number(seg[2]); menu = 'productos'; }
    if (!TITULOS[clave]) { clave = 'panel'; menu = 'panel'; }
    return { clave: clave, id: id, params: params, menu: menu };
  }

  function mostrar() {
    var r = leerRuta();
    cerrarDialogo();
    titulo.textContent = TITULOS[r.clave];
    document.title = TITULOS[r.clave] + ' - Papelería - Inventario';
    vista.replaceChildren();
    document.querySelectorAll('.menu a').forEach(function (a) {
      if (a.dataset.ruta === r.menu) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });
    if (r.clave === 'nuevo') { P.nuevo(r.id); }
    else if (r.clave === 'registrar') { P.registrar(r.params); }
    else { P[r.clave](); }
    window.scrollTo(0, 0);
  }
  document.getElementById('btn-restablecer').addEventListener('click', function () {
    confirmar('Restablecer datos', 'Se borrarán los cambios hechos en este navegador y volverán los datos de demostración.', 'Restablecer',
      function () { D.restablecer(); location.hash = '#/panel'; location.reload(); }, true);
  });
  window.addEventListener('hashchange', mostrar);
  mostrar();
})();
