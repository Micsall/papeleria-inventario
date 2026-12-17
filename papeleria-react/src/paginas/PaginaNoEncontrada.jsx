import { Link } from 'react-router-dom';

// Se muestra cuando la dirección escrita no existe.
export default function PaginaNoEncontrada() {
  return (
    <div className="tarjeta">
      <h2>Página no encontrada</h2>
      <p>La dirección que escribió no existe.</p>
      <Link to="/productos">Volver a productos</Link>
    </div>
  );
}
