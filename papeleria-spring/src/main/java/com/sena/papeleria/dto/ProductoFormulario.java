package com.sena.papeleria.dto;

import com.sena.papeleria.modelo.Producto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Datos que llegan del formulario HTML. Se usa una clase aparte de la
 * entidad Producto para validar lo que escribe el usuario antes de
 * tocar la base de datos. Las anotaciones (@NotBlank, @Min...) son
 * las reglas de validacion; Spring las revisa automaticamente.
 */
public class ProductoFormulario {

    /** Vacio al crear un producto nuevo; con valor al editar. */
    private Integer idProducto;

    @NotBlank(message = "El codigo es obligatorio.")
    @Size(max = 20, message = "El codigo puede tener maximo 20 caracteres.")
    @Pattern(regexp = "[A-Za-z0-9-]+", message = "El codigo solo puede tener letras, numeros y guion.")
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio.")
    @Size(max = 100, message = "El nombre puede tener maximo 100 caracteres.")
    private String nombre;

    @NotNull(message = "Seleccione una categoria.")
    private Integer idCategoria;

    @NotNull(message = "El precio de compra es obligatorio.")
    @DecimalMin(value = "0.00", message = "El precio de compra no puede ser negativo.")
    private BigDecimal precioCompra;

    @NotNull(message = "El precio de venta es obligatorio.")
    @DecimalMin(value = "0.00", message = "El precio de venta no puede ser negativo.")
    private BigDecimal precioVenta;

    @NotNull(message = "El stock minimo es obligatorio.")
    @Min(value = 0, message = "El stock minimo debe ser 0 o mayor.")
    private Integer stockMinimo;

    /** Crea el formulario ya lleno con los datos de un producto (para editar). */
    public static ProductoFormulario desde(Producto producto) {
        ProductoFormulario formulario = new ProductoFormulario();
        formulario.setIdProducto(producto.getIdProducto());
        formulario.setCodigo(producto.getCodigo());
        formulario.setNombre(producto.getNombre());
        formulario.setIdCategoria(producto.getCategoria().getIdCategoria());
        formulario.setPrecioCompra(producto.getPrecioCompra());
        formulario.setPrecioVenta(producto.getPrecioVenta());
        formulario.setStockMinimo(producto.getStockMinimo());
        return formulario;
    }

    public Integer getIdProducto() {
        return idProducto;
    }

    public void setIdProducto(Integer idProducto) {
        this.idProducto = idProducto;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public Integer getIdCategoria() {
        return idCategoria;
    }

    public void setIdCategoria(Integer idCategoria) {
        this.idCategoria = idCategoria;
    }

    public BigDecimal getPrecioCompra() {
        return precioCompra;
    }

    public void setPrecioCompra(BigDecimal precioCompra) {
        this.precioCompra = precioCompra;
    }

    public BigDecimal getPrecioVenta() {
        return precioVenta;
    }

    public void setPrecioVenta(BigDecimal precioVenta) {
        this.precioVenta = precioVenta;
    }

    public Integer getStockMinimo() {
        return stockMinimo;
    }

    public void setStockMinimo(Integer stockMinimo) {
        this.stockMinimo = stockMinimo;
    }
}
