import Boton from './Boton.jsx';

// Ventana que pide confirmar una acción difícil de deshacer (por ejemplo, eliminar).
export default function ModalConfirmacion({ abierto, mensaje, onConfirmar, onCancelar }) {
  if (!abierto) return null;
  return (
    <div className="fondo-modal">
      <div className="modal">
        <p>{mensaje}</p>
        <div className="acciones">
          <Boton variante="peligro" onClick={onConfirmar}>Sí, continuar</Boton>
          <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>
        </div>
      </div>
    </div>
  );
}
