import { useState } from 'react';
import CampoFormulario from './CampoFormulario.jsx';
import Boton from './Boton.jsx';

// Formulario para registrar una entrada o salida de inventario.
export default function FormularioMovimiento({ productos, motivos, onGuardar }) {
  const [datos, setDatos] = useState({ productoId: '', motivoId: '', cantidad: '' });
  const [errores, setErrores] = useState({});

  function cambiar(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  function enviar(evento) {
    evento.preventDefault();
    const e = {};
    if (!datos.productoId) e.productoId = 'Seleccione un producto.';
    if (!datos.motivoId) e.motivoId = 'Seleccione un motivo.';
    if (!datos.cantidad || Number(datos.cantidad) <= 0) e.cantidad = 'La cantidad debe ser mayor a 0.';
    setErrores(e);
    if (Object.keys(e).length > 0) return;
    onGuardar({
      productoId: Number(datos.productoId),
      motivoId: Number(datos.motivoId),
      cantidad: Number(datos.cantidad),
    });
    setDatos({ productoId: '', motivoId: '', cantidad: '' });
  }

  return (
    <form className="tarjeta formulario" onSubmit={enviar}>
      <h3>Registrar movimiento</h3>
      <CampoFormulario
        etiqueta="Producto" nombre="productoId" valor={datos.productoId} onCambio={cambiar} error={errores.productoId}
        opciones={productos.filter((p) => p.activo).map((p) => ({ valor: p.id, texto: p.codigo + ' - ' + p.nombre }))}
      />
      <CampoFormulario
        etiqueta="Motivo" nombre="motivoId" valor={datos.motivoId} onCambio={cambiar} error={errores.motivoId}
        opciones={motivos.map((m) => ({ valor: m.id, texto: m.nombre + ' (' + m.tipo.toLowerCase() + ')' }))}
      />
      <CampoFormulario etiqueta="Cantidad" nombre="cantidad" tipo="number" valor={datos.cantidad} onCambio={cambiar} error={errores.cantidad} />
      <Boton tipo="submit">Registrar</Boton>
    </form>
  );
}
