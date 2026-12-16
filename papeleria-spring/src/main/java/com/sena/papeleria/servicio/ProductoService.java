package com.sena.papeleria.servicio;

import com.sena.papeleria.dto.ProductoFormulario;
import com.sena.papeleria.modelo.Categoria;
import com.sena.papeleria.modelo.Producto;
import com.sena.papeleria.repositorio.CategoriaRepository;
import com.sena.papeleria.repositorio.ProductoRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Logica de negocio del modulo de productos.
 * El controlador no habla directo con la base de datos: le pide las cosas
 * a este servicio, y el servicio usa los repositorios. Asi cada clase
 * tiene una sola responsabilidad.
 *
 * @Transactional hace que cada metodo sea "todo o nada": si algo falla
 * (por ejemplo una regla de la base de datos), se deshacen los cambios.
 */
@Service
public class ProductoService {

    private final ProductoRepository productoRepositorio;
    private final CategoriaRepository categoriaRepositorio;

    /** Spring entrega los repositorios solo (inyeccion de dependencias). */
    public ProductoService(ProductoRepository productoRepositorio,
            CategoriaRepository categoriaRepositorio) {
        this.productoRepositorio = productoRepositorio;
        this.categoriaRepositorio = categoriaRepositorio;
    }

    /** READ: lista todos los productos o, si hay texto, filtra por codigo o nombre. */
    @Transactional(readOnly = true)
    public List<Producto> listar(String texto) {
        if (texto == null || texto.trim().isEmpty()) {
            return productoRepositorio.findAllByOrderByCodigoAsc();
        }
        return productoRepositorio.buscarPorTexto(texto.trim());
    }

    /** READ: busca un producto por su id. */
    @Transactional(readOnly = true)
    public Optional<Producto> buscarPorId(Integer idProducto) {
        return productoRepositorio.findById(idProducto);
    }

    /** READ: categorias para llenar la lista desplegable del formulario. */
    @Transactional(readOnly = true)
    public List<Categoria> listarCategorias() {
        return categoriaRepositorio.findAllByOrderByNombreAsc();
    }

    /**
     * CREATE: crea un producto nuevo. La existencia queda en 0 porque la
     * base de datos lo exige (regla RN13).
     *
     * @return el producto guardado, ya con su id asignado
     * @throws IllegalArgumentException si el codigo ya existe o la categoria no existe
     */
    @Transactional
    public Producto crear(ProductoFormulario formulario) {
        String codigo = normalizarCodigo(formulario.getCodigo());
        if (productoRepositorio.existsByCodigo(codigo)) {
            throw new IllegalArgumentException("Ya existe un producto con ese codigo.");
        }
        Producto producto = new Producto();
        copiarDatos(formulario, producto, codigo);
        // saveAndFlush envia el INSERT ya, para detectar errores de la BD aqui mismo
        return productoRepositorio.saveAndFlush(producto);
    }

    /**
     * UPDATE: modifica los datos del producto (no toca existencia ni estado).
     *
     * @throws IllegalArgumentException si el producto no existe, el codigo
     *         lo usa otro producto o la categoria no existe
     */
    @Transactional
    public void actualizar(Integer idProducto, ProductoFormulario formulario) {
        Producto producto = productoRepositorio.findById(idProducto)
                .orElseThrow(() -> new IllegalArgumentException("El producto no existe."));
        String codigo = normalizarCodigo(formulario.getCodigo());
        if (productoRepositorio.existsByCodigoAndIdProductoNot(codigo, idProducto)) {
            throw new IllegalArgumentException("Ya existe otro producto con ese codigo.");
        }
        copiarDatos(formulario, producto, codigo);
        productoRepositorio.saveAndFlush(producto);
    }

    /**
     * UPDATE: cambia el estado a ACTIVO o INACTIVO. La base de datos no deja
     * inactivar un producto con existencia mayor que 0 (regla RN10).
     */
    @Transactional
    public void cambiarEstado(Integer idProducto, String estado) {
        if (!"ACTIVO".equals(estado) && !"INACTIVO".equals(estado)) {
            throw new IllegalArgumentException("Estado no valido.");
        }
        Producto producto = productoRepositorio.findById(idProducto)
                .orElseThrow(() -> new IllegalArgumentException("El producto no existe."));
        producto.setEstado(estado);
        productoRepositorio.saveAndFlush(producto);
    }

    /**
     * DELETE: elimina el producto. Si ya tiene movimientos, la llave foranea
     * de MySQL lo impide y se lanza una excepcion.
     */
    @Transactional
    public void eliminar(Integer idProducto) {
        if (!productoRepositorio.existsById(idProducto)) {
            throw new IllegalArgumentException("El producto no existe.");
        }
        productoRepositorio.deleteById(idProducto);
        productoRepositorio.flush();
    }

    // ------------------------------------------------------------------
    // Metodos privados de apoyo
    // ------------------------------------------------------------------

    /** Quita espacios y deja el codigo en mayusculas (CUA-001). */
    private String normalizarCodigo(String codigo) {
        return codigo.trim().toUpperCase();
    }

    /** Copia los datos del formulario a la entidad y valida la categoria. */
    private void copiarDatos(ProductoFormulario formulario, Producto producto, String codigo) {
        Categoria categoria = categoriaRepositorio.findById(formulario.getIdCategoria())
                .orElseThrow(() -> new IllegalArgumentException("La categoria elegida no existe."));
        producto.setCodigo(codigo);
        producto.setNombre(formulario.getNombre().trim());
        producto.setCategoria(categoria);
        producto.setPrecioCompra(formulario.getPrecioCompra());
        producto.setPrecioVenta(formulario.getPrecioVenta());
        producto.setStockMinimo(formulario.getStockMinimo());
    }
}
