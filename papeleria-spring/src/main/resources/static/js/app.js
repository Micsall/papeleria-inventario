// Pide confirmacion antes de eliminar un producto.
// Cada formulario de eliminar guarda el codigo en el atributo data-codigo.
document.querySelectorAll('.form-eliminar').forEach(function (formulario) {
    formulario.addEventListener('submit', function (evento) {
        var codigo = formulario.getAttribute('data-codigo');
        if (!confirm('Eliminar el producto ' + codigo + '?')) {
            evento.preventDefault();
        }
    });
});
