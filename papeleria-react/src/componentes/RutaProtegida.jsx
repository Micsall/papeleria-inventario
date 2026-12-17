import { Navigate, Outlet } from 'react-router-dom';
import { useSesion } from '../contexto/SesionContexto.jsx';

// Protege las páginas privadas: sin sesión redirige al login.
export default function RutaProtegida() {
  const { usuario } = useSesion();
  return usuario ? <Outlet /> : <Navigate to="/login" replace />;
}
