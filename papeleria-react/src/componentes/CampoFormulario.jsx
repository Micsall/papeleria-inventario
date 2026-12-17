// Etiqueta + campo de entrada + mensaje de error, usado en todos los formularios.
// Si se pasa "opciones" se dibuja una lista desplegable; si no, un campo normal.
export default function CampoFormulario({ etiqueta, nombre, valor, onCambio, tipo = 'text', opciones, error, deshabilitado = false }) {
  return (
    <div className="campo">
      <label htmlFor={nombre}>{etiqueta}</label>
      {opciones ? (
        <select id={nombre} name={nombre} value={valor} onChange={onCambio} disabled={deshabilitado}>
          <option value="">Seleccione...</option>
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>{o.texto}</option>
          ))}
        </select>
      ) : (
        <input id={nombre} name={nombre} type={tipo} value={valor} onChange={onCambio} disabled={deshabilitado} />
      )}
      {error && <span className="error-campo">{error}</span>}
    </div>
  );
}
