package com.sena.papeleria.controlador;

import com.sena.papeleria.dto.ProductoFormulario;
import com.sena.papeleria.modelo.Producto;
import com.sena.papeleria.servicio.ProductoService;
import jakarta.validation.Valid;
import java.util.Optional;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.TransactionException;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

/**
 * Controlador web del modulo de productos (patron MVC).
 * Recibe las solicitudes del navegador, le pide el trabajo al servicio
 * y elige la plantilla HTML (Thymeleaf) que se muestra.
 *
 * GET  -> pedir informacion (listar, buscar, abrir formularios).
 * POST -> enviar datos que cambian algo (guardar, eliminar, cambiar estado).
 */
@Controller
@RequestMapping("/productos")
public class ProductoController {

    private static final String VISTA_LISTADO = "productos";
    private static final String VISTA_FORMULARIO = "formulario";
    private static final String REDIRIGIR_LISTADO = "redirect:/productos";

    private final ProductoService productoServicio;

    public ProductoController(ProductoService productoServicio) {
        this.productoServicio = productoServicio;
    }

    /** GET /productos  o  /productos?q=texto : muestra el listado. */
    @GetMapping
    public String listar(@RequestParam(name = "q", required = false) String texto, Model modelo) {
        modelo.addAttribute("productos", productoServicio.listar(texto));
        modelo.addAttribute("busqueda", texto == null ? "" : texto.trim());
        return VISTA_LISTADO;
    }

    /** GET /productos/nuevo : formulario vacio para crear. */
    @GetMapping("/nuevo")
    public String nuevo(Model modelo) {
        prepararFormulario(modelo, new ProductoFormulario());
        return VISTA_FORMULARIO;
    }

    /** GET /productos/{id}/editar : formulario lleno para modificar. */
    @GetMapping("/{id}/editar")
    public String editar(@PathVariable("id") Integer idProducto, Model modelo,
            RedirectAttributes avisos) {
        Optional<Producto> producto = productoServicio.buscarPorId(idProducto);
        if (!producto.isPresent()) {
            avisos.addFlashAttribute("error", "El producto que quiere editar no existe.");
            return REDIRIGIR_LISTADO;
        }
        prepararFormulario(modelo, ProductoFormulario.desde(producto.get()));
        return VISTA_FORMULARIO;
    }

    /**
     * POST /productos/guardar : crea o actualiza segun traiga o no el id.
     * @Valid hace que Spring revise las reglas de validacion del formulario;
     * los errores quedan en el objeto BindingResult.
     */
    @PostMapping("/guardar")
    public String guardar(@Valid @ModelAttribute("formulario") ProductoFormulario formulario,
            BindingResult resultado, Model modelo, RedirectAttributes avisos) {
        if (!resultado.hasErrors()) {
            try {
                if (formulario.getIdProducto() == null) {
                    Producto creado = productoServicio.crear(formulario);
                    avisos.addFlashAttribute("mensaje",
                            "Producto creado con id " + creado.getIdProducto() + " y existencia 0.");
                } else {
                    productoServicio.actualizar(formulario.getIdProducto(), formulario);
                    avisos.addFlashAttribute("mensaje", "Producto actualizado.");
                }
                // Post-Redirect-Get: evita que al recargar se repita el guardado
                return REDIRIGIR_LISTADO;
            } catch (IllegalArgumentException e) {
                resultado.reject("negocio", e.getMessage());
            } catch (DataAccessException | TransactionException e) {
                resultado.reject("basededatos", traducirError(e));
            }
        }
        // Hubo errores: se vuelve a mostrar el formulario con los avisos
        modelo.addAttribute("categorias", productoServicio.listarCategorias());
        return VISTA_FORMULARIO;
    }

    /** POST /productos/{id}/eliminar : borra el producto. */
    @PostMapping("/{id}/eliminar")
    public String eliminar(@PathVariable("id") Integer idProducto, RedirectAttributes avisos) {
        try {
            productoServicio.eliminar(idProducto);
            avisos.addFlashAttribute("mensaje", "Producto eliminado.");
        } catch (IllegalArgumentException e) {
            avisos.addFlashAttribute("error", e.getMessage());
        } catch (DataIntegrityViolationException e) {
            // La llave foranea impide borrar productos que ya tienen movimientos
            avisos.addFlashAttribute("error",
                    "No se puede eliminar: el producto ya tiene movimientos. Inactivelo en lugar de eliminarlo.");
        } catch (DataAccessException | TransactionException e) {
            avisos.addFlashAttribute("error", traducirError(e));
        }
        return REDIRIGIR_LISTADO;
    }

    /** POST /productos/{id}/estado : activa o inactiva el producto. */
    @PostMapping("/{id}/estado")
    public String cambiarEstado(@PathVariable("id") Integer idProducto,
            @RequestParam("estado") String estado, RedirectAttributes avisos) {
        try {
            productoServicio.cambiarEstado(idProducto, estado);
            avisos.addFlashAttribute("mensaje", "Producto " + estado.toLowerCase() + ".");
        } catch (IllegalArgumentException e) {
            avisos.addFlashAttribute("error", e.getMessage());
        } catch (DataAccessException | TransactionException e) {
            // Por ejemplo: la regla RN10 de la base de datos
            avisos.addFlashAttribute("error", traducirError(e));
        }
        return REDIRIGIR_LISTADO;
    }

    // ------------------------------------------------------------------
    // Metodos privados de apoyo
    // ------------------------------------------------------------------

    private void prepararFormulario(Model modelo, ProductoFormulario formulario) {
        modelo.addAttribute("formulario", formulario);
        modelo.addAttribute("categorias", productoServicio.listarCategorias());
    }

    /** Saca el mensaje original de MySQL (por ejemplo el de un trigger) para mostrarlo al usuario. */
    private String traducirError(Exception e) {
        Throwable causa = NestedExceptionUtils.getMostSpecificCause(e);
        String mensaje = causa.getMessage();
        return mensaje == null ? "Error al acceder a la base de datos." : mensaje;
    }
}
