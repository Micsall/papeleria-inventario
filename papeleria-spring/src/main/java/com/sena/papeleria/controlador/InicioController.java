package com.sena.papeleria.controlador;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Controlador de la pagina de inicio: cuando alguien entra a la raiz del
 * sitio (http://localhost:8080/) lo lleva al listado de productos.
 */
@Controller
public class InicioController {

    @GetMapping("/")
    public String inicio() {
        return "redirect:/productos";
    }
}
