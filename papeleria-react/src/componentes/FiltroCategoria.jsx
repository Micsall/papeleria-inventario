// Lista desplegable para filtrar productos por categoría.
export default function FiltroCategoria({ categorias, valor, onCambio }) {
  return (
    <select className="busqueda" value={valor} onChange={(e) => onCambio(e.target.value)}>
      <option value="">Todas las categorías</option>
      {categorias.map((c) => (
        <option key={c.id} value={c.id}>{c.nombre}</option>
      ))}
    </select>
  );
}
