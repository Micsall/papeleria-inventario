import { useState } from 'react';
import BarraBusqueda from './BarraBusqueda.jsx';
import Boton from './Boton.jsx';

// Tabla de proveedores con búsqueda por nombre (reutiliza BarraBusqueda).
export default function TablaProveedores({ proveedores, puedeEditar, onEditar, onEliminar }) {
  const [texto, setTexto] = useState('');
  const visibles = proveedores.filter((p) => p.nombre.toLowerCase().includes(texto.toLowerCase()));
  return (
    <>
      <BarraBusqueda valor={texto} onCambio={setTexto} placeholder="Buscar proveedor..." />
      <table className="tabla">
        <thead><tr><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Acciones</th></tr></thead>
        <tbody>
          {visibles.map((p) => (
            <tr key={p.id}>
              <td>{p.nombre}</td><td>{p.telefono}</td><td>{p.correo}</td>
              <td className="acciones">
                {puedeEditar && <Boton variante="secundario" onClick={() => onEditar(p)}>Editar</Boton>}
                {puedeEditar && <Boton variante="peligro" onClick={() => onEliminar(p)}>Eliminar</Boton>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
