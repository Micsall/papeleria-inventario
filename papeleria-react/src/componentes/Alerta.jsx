// Cuadro de mensaje: tipo "exito" (verde) o "error" (rojo). No dibuja nada si no hay mensaje.
export default function Alerta({ tipo = 'exito', mensaje }) {
  if (!mensaje) return null;
  return <div className={'alerta alerta-' + tipo} role="alert">{mensaje}</div>;
}
