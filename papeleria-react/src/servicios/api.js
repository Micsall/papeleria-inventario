// Capa de datos del front-end.
// Simula la API del sistema con localStorage, para que el módulo funcione
// sin servidor. Todas las funciones devuelven promesas (como lo haría fetch),
// por lo que luego se pueden reemplazar por llamadas reales al back-end
// (Spring Boot) sin cambiar los componentes.

const CLAVE = 'papeleria_datos_v1';

// Datos iniciales que representan la base de datos papeleria_inventario.
const DATOS_INICIALES = {
  usuarios: [
    { usuario: 'admin', clave: 'admin123', nombre: 'Administrador', rol: 'ADMIN' },
    { usuario: 'empleado', clave: 'emp123', nombre: 'Empleado de ventas', rol: 'EMPLEADO' },
  ],
  categorias: [
    { id: 1, nombre: 'Cuadernos' },
    { id: 2, nombre: 'Escritura' },
    { id: 3, nombre: 'Papel' },
    { id: 4, nombre: 'Arte' },
    { id: 5, nombre: 'Oficina' },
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

// Lee todos los datos guardados (o los crea la primera vez).
function leer() {
  const texto = localStorage.getItem(CLAVE);
  if (texto) return JSON.parse(texto);
  localStorage.setItem(CLAVE, JSON.stringify(DATOS_INICIALES));
  return structuredClone(DATOS_INICIALES);
}

// Guarda todos los datos.
function guardar(datos) {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
}

// Devuelve el siguiente id disponible de una lista.
function siguienteId(lista) {
  return lista.reduce((mayor, x) => Math.max(mayor, x.id), 0) + 1;
}

// Pequeña espera para imitar el tiempo de respuesta de un servidor.
const esperar = () => new Promise((r) => setTimeout(r, 120));

// ---------- Sesión ----------
export async function iniciarSesion(nombreUsuario, clave) {
  await esperar();
  const u = leer().usuarios.find(
    (x) => x.usuario === nombreUsuario && x.clave === clave
  );
  if (!u) throw new Error('Usuario o contraseña incorrectos.');
  return { usuario: u.usuario, nombre: u.nombre, rol: u.rol };
}

// ---------- Categorías y motivos ----------
export async function listarCategorias() {
  await esperar();
  return leer().categorias;
}

export async function listarMotivos() {
  await esperar();
  return leer().motivos;
}

// ---------- Productos ----------
export async function listarProductos() {
  await esperar();
  return leer().productos;
}

// Crea o modifica un producto. La existencia NO se edita aquí (regla RN13):
// al crear empieza en 0 y solo cambia con movimientos de inventario.
export async function guardarProducto(producto) {
  await esperar();
  const datos = leer();
  const repetido = datos.productos.some(
    (p) => p.codigo.toLowerCase() === producto.codigo.toLowerCase() && p.id !== producto.id
  );
  if (repetido) throw new Error('Ya existe un producto con ese código.');

  if (producto.id) {
    const actual = datos.productos.find((p) => p.id === producto.id);
    // Regla RN10: no se puede inactivar un producto con existencia mayor a 0.
    if (!producto.activo && actual.activo && actual.existencia > 0) {
      throw new Error('No se puede inactivar un producto con existencia mayor a 0 (RN10).');
    }
    Object.assign(actual, { ...producto, existencia: actual.existencia });
  } else {
    datos.productos.push({ ...producto, id: siguienteId(datos.productos), existencia: 0 });
  }
  guardar(datos);
}

export async function eliminarProducto(id) {
  await esperar();
  const datos = leer();
  const p = datos.productos.find((x) => x.id === id);
  if (p && p.existencia > 0) {
    throw new Error('No se puede eliminar un producto con existencia mayor a 0.');
  }
  datos.productos = datos.productos.filter((x) => x.id !== id);
  guardar(datos);
}

// ---------- Movimientos ----------
export async function listarMovimientos() {
  await esperar();
  return leer().movimientos;
}

// Registra un movimiento y actualiza la existencia (regla RN13).
export async function registrarMovimiento({ productoId, motivoId, cantidad }) {
  await esperar();
  const datos = leer();
  const producto = datos.productos.find((p) => p.id === productoId);
  const motivo = datos.motivos.find((m) => m.id === motivoId);
  if (!producto || !motivo) throw new Error('Producto o motivo no válido.');
  if (!producto.activo) throw new Error('El producto está inactivo.');
  if (cantidad <= 0) throw new Error('La cantidad debe ser mayor a 0.');

  if (motivo.tipo === 'SALIDA') {
    if (cantidad > producto.existencia) {
      throw new Error('La salida supera la existencia disponible (' + producto.existencia + ').');
    }
    producto.existencia -= cantidad;
  } else {
    producto.existencia += cantidad;
  }
  datos.movimientos.unshift({
    id: siguienteId(datos.movimientos),
    fecha: new Date().toLocaleString('es-CO'),
    productoNombre: producto.nombre,
    motivoNombre: motivo.nombre,
    tipo: motivo.tipo,
    cantidad,
  });
  guardar(datos);
}

// ---------- Proveedores ----------
export async function listarProveedores() {
  await esperar();
  return leer().proveedores;
}

export async function guardarProveedor(proveedor) {
  await esperar();
  const datos = leer();
  if (proveedor.id) {
    Object.assign(datos.proveedores.find((p) => p.id === proveedor.id), proveedor);
  } else {
    datos.proveedores.push({ ...proveedor, id: siguienteId(datos.proveedores) });
  }
  guardar(datos);
}

export async function eliminarProveedor(id) {
  await esperar();
  const datos = leer();
  datos.proveedores = datos.proveedores.filter((p) => p.id !== id);
  guardar(datos);
}
