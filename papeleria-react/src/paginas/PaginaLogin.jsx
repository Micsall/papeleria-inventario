import { useNavigate } from 'react-router-dom';
import { useSesion } from '../contexto/SesionContexto.jsx';
import FormularioLogin from '../componentes/FormularioLogin.jsx';

// Pantalla de inicio de sesión. Al ingresar, lleva a la lista de productos.
export default function PaginaLogin() {
  const { entrar } = useSesion();
  const navegar = useNavigate();

  async function ingresar(usuario, clave) {
    await entrar(usuario, clave);
    navegar('/productos');
  }

  return (
    <div className="login">
      <FormularioLogin onEnviar={ingresar} />
      <p className="nota">
        Usuarios de prueba: <strong>admin / admin123</strong> (administrador) y{' '}
        <strong>empleado / emp123</strong> (empleado).
      </p>
    </div>
  );
}
