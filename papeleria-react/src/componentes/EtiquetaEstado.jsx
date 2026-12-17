// Muestra ACTIVO o INACTIVO con un color distinto.
export default function EtiquetaEstado({ activo }) {
  return (
    <span className={'etiqueta ' + (activo ? 'etiqueta-activo' : 'etiqueta-inactivo')}>
      {activo ? 'ACTIVO' : 'INACTIVO'}
    </span>
  );
}
