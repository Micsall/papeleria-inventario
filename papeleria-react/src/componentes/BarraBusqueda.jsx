// Campo de texto que filtra mientras se escribe.
export default function BarraBusqueda({ valor, onCambio, placeholder = 'Buscar...' }) {
  return (
    <input
      className="busqueda"
      type="search"
      value={valor}
      placeholder={placeholder}
      onChange={(e) => onCambio(e.target.value)}
    />
  );
}
