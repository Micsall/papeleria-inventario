import { NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../contexto/SesionContexto.jsx';
import Boton from './Boton.jsx';

// Barra superior: nombre de la papelería, enlaces y botón de cerrar sesión.
// Solo muestra los enlaces cuando hay una sesión iniciada.
export default function BarraNavegacion() {
  const { usuario, salir } = useSesion();
  const navegar = useNavigate();

  function cerrarSesion() {
    salir();
    navegar('/login');
  }

  return (
    <header className="barra">
      <span className="barra-titulo">Papelería · Inventario</span>
      {usuario && (
        <nav className="barra-enlaces">
          <NavLink to="/productos">Productos</NavLink>
          <NavLink to="/movimientos">Movimientos</NavLink>
          <NavLink to="/proveedores">Proveedores</NavLink>
          <span className="barra-usuario">{usuario.nombre} ({usuario.rol})</span>
          <Boton variante="secundario" onClick={cerrarSesion}>Salir</Boton>
        </nav>
      )}
    </header>
  );
}
