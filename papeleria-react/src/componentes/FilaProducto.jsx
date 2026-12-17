import Boton from './Boton.jsx';
import EtiquetaEstado from './EtiquetaEstado.jsx';

// Una fila de la tabla. Resalta el stock bajo y muestra las acciones según el rol.
export default function FilaProducto({ producto, categoria, puedeEliminar, onEditar, onEliminar }) {
  const stockBajo = producto.activo && producto.existencia <= producto.stockMinimo;
  return (
    <tr className={stockBajo ? 'fila-alerta' : ''}>
      <td>{producto.codigo}</td>
      <td>{producto.nombre}</td>
      <td>{categoria}</td>
      <td>${producto.precio.toLocaleString('es-CO')}</td>
      <td>{producto.existencia}</td>
      <td>{producto.stockMinimo}</td>
      <td><EtiquetaEstado activo={producto.activo} /></td>
      <td className="acciones">
        <Boton variante="secundario" onClick={() => onEditar(producto)}>Editar</Boton>
        {puedeEliminar && <Boton variante="peligro" onClick={() => onEliminar(producto)}>Eliminar</Boton>}
      </td>
    </tr>
  );
}
