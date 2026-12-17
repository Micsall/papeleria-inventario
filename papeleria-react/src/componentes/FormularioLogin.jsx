import { useState } from 'react';
import CampoFormulario from './CampoFormulario.jsx';
import Boton from './Boton.jsx';
import Alerta from './Alerta.jsx';

// Formulario de ingreso: pide usuario y contraseña y los envía con onEnviar.
export default function FormularioLogin({ onEnviar }) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');

  async function manejarEnvio(evento) {
    evento.preventDefault(); // evita que el navegador recargue la página
    setError('');
    if (!usuario.trim() || !clave) {
      setError('Escriba el usuario y la contraseña.');
      return;
    }
    try {
      await onEnviar(usuario.trim(), clave);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form className="tarjeta formulario" onSubmit={manejarEnvio}>
      <h2>Iniciar sesión</h2>
      <Alerta tipo="error" mensaje={error} />
      <CampoFormulario etiqueta="Usuario" nombre="usuario" valor={usuario} onCambio={(e) => setUsuario(e.target.value)} />
      <CampoFormulario etiqueta="Contraseña" nombre="clave" tipo="password" valor={clave} onCambio={(e) => setClave(e.target.value)} />
      <Boton tipo="submit">Ingresar</Boton>
    </form>
  );
}
