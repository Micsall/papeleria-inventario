// Muestra cuántos productos activos están en o por debajo del stock mínimo.
export default function ResumenStockBajo({ productos }) {
  const bajos = productos.filter((p) => p.activo && p.existencia <= p.stockMinimo);
  if (bajos.length === 0) return <div className="resumen resumen-ok">Todo el inventario está sobre el stock mínimo.</div>;
  return (
    <div className="resumen resumen-alerta">
      <strong>{bajos.length}</strong> producto(s) con stock bajo: {bajos.map((p) => p.nombre).join(', ')}.
    </div>
  );
}
