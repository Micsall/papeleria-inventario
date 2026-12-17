// Historial de movimientos: fecha, producto, motivo, tipo y cantidad.
export default function TablaMovimientos({ movimientos }) {
  if (movimientos.length === 0) return <p>Aún no hay movimientos registrados.</p>;
  return (
    <table className="tabla">
      <thead>
        <tr><th>Fecha</th><th>Producto</th><th>Motivo</th><th>Tipo</th><th>Cantidad</th></tr>
      </thead>
      <tbody>
        {movimientos.map((m) => (
          <tr key={m.id}>
            <td>{m.fecha}</td><td>{m.productoNombre}</td><td>{m.motivoNombre}</td>
            <td>{m.tipo}</td><td>{m.tipo === 'SALIDA' ? '-' : '+'}{m.cantidad}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
