import { useState } from 'react';
import CampoFormulario from './CampoFormulario.jsx';
import Boton from './Boton.jsx';

const VACIO = { codigo: '', nombre: '', categoriaId: '', precio: '', stockMinimo: '', activo: true };

// Formulario para crear o editar un producto.
// No incluye la existencia: solo cambia con movimientos (regla RN13).
export default function FormularioProducto({ producto, categorias, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(producto ? { ...producto } : VACIO);
  const [errores, setErrores] = useState({});

  function cambiar(e) {
    const { name, value, type, checked } = e.target;
    setDatos({ ...datos, [name]: type === 'checkbox' ? checked : value });
  }

  // Valida los campos y devuelve un objeto con los errores encontrados.
  function validar() {
    const e = {};
    if (!datos.codigo.trim()) e.codigo = 'El código es obligatorio.';
    if (!datos.nombre.trim()) e.nombre = 'El nombre es obligatorio.';
    if (!datos.categoriaId) e.categoriaId = 'Seleccione una categoría.';
    if (datos.precio === '' || Number(datos.precio) <= 0) e.precio = 'El precio debe ser mayor a 0.';
    if (datos.stockMinimo === '' || Number(datos.stockMinimo) < 0) e.stockMinimo = 'El stock mínimo no puede ser negativo.';
    return e;
  }

  function enviar(evento) {
    evento.preventDefault();
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;
    onGuardar({
      ...datos,
      codigo: datos.codigo.trim(),
      nombre: datos.nombre.trim(),
      categoriaId: Number(datos.categoriaId),
      precio: Number(datos.precio),
      stockMinimo: Number(datos.stockMinimo),
    });
  }

  return (
    <form className="tarjeta formulario" onSubmit={enviar}>
      <h3>{producto ? 'Editar producto' : 'Nuevo producto'}</h3>
      <CampoFormulario etiqueta="Código" nombre="codigo" valor={datos.codigo} onCambio={cambiar} error={errores.codigo} />
      <CampoFormulario etiqueta="Nombre" nombre="nombre" valor={datos.nombre} onCambio={cambiar} error={errores.nombre} />
      <CampoFormulario
        etiqueta="Categoría" nombre="categoriaId" valor={datos.categoriaId} onCambio={cambiar} error={errores.categoriaId}
        opciones={categorias.map((c) => ({ valor: c.id, texto: c.nombre }))}
      />
      <CampoFormulario etiqueta="Precio" nombre="precio" tipo="number" valor={datos.precio} onCambio={cambiar} error={errores.precio} />
      <CampoFormulario etiqueta="Stock mínimo" nombre="stockMinimo" tipo="number" valor={datos.stockMinimo} onCambio={cambiar} error={errores.stockMinimo} />
      {producto && (
        <label className="casilla">
          <input type="checkbox" name="activo" checked={datos.activo} onChange={cambiar} /> Producto activo
        </label>
      )}
      <div className="acciones">
        <Boton tipo="submit">Guardar</Boton>
        <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>
      </div>
    </form>
  );
}
