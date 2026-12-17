import { useState } from 'react';
import CampoFormulario from './CampoFormulario.jsx';
import Boton from './Boton.jsx';

const VACIO = { nombre: '', telefono: '', correo: '' };

// Formulario para crear o editar un proveedor.
export default function FormularioProveedor({ proveedor, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(proveedor ? { ...proveedor } : VACIO);
  const [errores, setErrores] = useState({});

  function cambiar(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  function enviar(evento) {
    evento.preventDefault();
    const e = {};
    if (!datos.nombre.trim()) e.nombre = 'El nombre es obligatorio.';
    if (!/^[0-9]{7,10}$/.test(datos.telefono)) e.telefono = 'Teléfono de 7 a 10 dígitos.';
    if (!/^\S+@\S+\.\S+$/.test(datos.correo)) e.correo = 'Correo no válido.';
    setErrores(e);
    if (Object.keys(e).length === 0) onGuardar(datos);
  }

  return (
    <form className="tarjeta formulario" onSubmit={enviar}>
      <h3>{proveedor ? 'Editar proveedor' : 'Nuevo proveedor'}</h3>
      <CampoFormulario etiqueta="Nombre" nombre="nombre" valor={datos.nombre} onCambio={cambiar} error={errores.nombre} />
      <CampoFormulario etiqueta="Teléfono" nombre="telefono" valor={datos.telefono} onCambio={cambiar} error={errores.telefono} />
      <CampoFormulario etiqueta="Correo" nombre="correo" valor={datos.correo} onCambio={cambiar} error={errores.correo} />
      <div className="acciones">
        <Boton tipo="submit">Guardar</Boton>
        <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>
      </div>
    </form>
  );
}
