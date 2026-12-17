// Botón reutilizable. "variante" cambia el color (normal, peligro, secundario).
export default function Boton({ children, onClick, variante = 'normal', tipo = 'button', deshabilitado = false }) {
  return (
    <button type={tipo} className={'boton boton-' + variante} onClick={onClick} disabled={deshabilitado}>
      {children}
    </button>
  );
}
