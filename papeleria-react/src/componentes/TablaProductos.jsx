import FilaProducto from './FilaProducto.jsx';

// Tabla de productos: dibuja una FilaProducto por cada producto recibido.
export default function TablaProductos({ productos, categorias, puedeEliminar, onEditar, onEliminar }) {
  if (productos.length === 0) return <p>No hay productos que coincidan.</p>;
  const nombreCategoria = (id) => categorias.find((c) => c.id === id)?.nombre ?? '-';
  return (
    <table className="tabla">
      <thead>
        <tr>
          <th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th>
          <th>Existencia</th><th>Mínimo</th><th>Estado</th><th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {productos.map((p) => (
          <FilaProducto
            key={p.id}
            producto={p}
            categoria={nombreCategoria(p.categoriaId)}
            puedeEliminar={puedeEliminar}
            onEditar={onEditar}
            onEliminar={onEliminar}
          />
        ))}
      </tbody>
    </table>
  );
}
