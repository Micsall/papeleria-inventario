package com.sena.papeleria;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Punto de entrada de la aplicacion.
 * La anotacion @SpringBootApplication le dice a Spring Boot que busque
 * automaticamente las clases del proyecto (controladores, servicios,
 * repositorios) y que configure el servidor web y la base de datos.
 */
@SpringBootApplication
public class PapeleriaApplication {

    public static void main(String[] args) {
        SpringApplication.run(PapeleriaApplication.class, args);
    }
}
