# Papeleria - Modulo de productos con Spring Boot

Evidencia **GA7-220501096-AA3-EV01** - Codificacion de modulos del software.
SENA, Tecnologo en Analisis y Desarrollo de Software, ficha 3336137.
Aprendiz: Michel Alexandra Salcedo.

Modulo de productos del proyecto "Software de gestion e inventario para una papeleria",
desarrollado con el framework **Spring Boot** y guardando los datos en **MySQL**
(base `papeleria_inventario`, scripts en la carpeta `sql/`).

## Que cumple la guia

| Requisito | Donde esta |
|---|---|
| Selecciona y aplica un framework | **Spring Boot 3.5** (Spring MVC, Spring Data JPA, validacion) + Thymeleaf; ver `pom.xml` |
| Integra herramientas para almacenamiento de datos | MySQL con **Spring Data JPA / Hibernate**: entidades `modelo/`, repositorios `repositorio/`, configuracion en `application.properties` |
| Estandar de codificacion y comentarios | Ver "Estandar de codificacion"; todas las clases llevan comentarios Javadoc y de apoyo |
| Versionamiento | Repositorio Git en GitHub (ver `enlace_repositorio.txt`) |

## Arquitectura (por capas)

```
Navegador -> controlador -> servicio -> repositorio -> MySQL
              (recibe)      (reglas)     (acceso a datos)
```

```
src/main/java/com/sena/papeleria/
    PapeleriaApplication.java      punto de entrada
    controlador/                   ProductoController, InicioController
    servicio/                      ProductoService (logica de negocio y transacciones)
    repositorio/                   ProductoRepository, CategoriaRepository (Spring Data JPA)
    modelo/                        Producto, Categoria (entidades JPA)
    dto/                           ProductoFormulario (datos del formulario + validaciones)
src/main/resources/
    templates/                     productos.html, formulario.html, fragmentos/base.html (Thymeleaf)
    static/                        css/estilo.css, js/app.js
    application.properties.ejemplo plantilla de configuracion (sin clave)
```

## Funcionalidades (CRUD)

| Operacion | Metodo | Ruta |
|---|---|---|
| Listar / buscar | GET | `/productos`, `/productos?q=texto` |
| Abrir formulario nuevo / editar | GET | `/productos/nuevo`, `/productos/{id}/editar` |
| Crear / actualizar | POST | `/productos/guardar` |
| Activar / inactivar | POST | `/productos/{id}/estado` |
| Eliminar | POST | `/productos/{id}/eliminar` |

Se respetan las reglas de la base de datos: la existencia solo cambia con movimientos (RN13) y
no se inactiva un producto con existencia mayor que 0 (RN10).

## Estandar de codificacion

- Paquetes en minuscula: `com.sena.papeleria.servicio`.
- Clases en PascalCase: `ProductoService`, `ProductoController`.
- Metodos y variables en camelCase: `listarCategorias`, `precioVenta`.
- Constantes en MAYUSCULAS_CON_GUION_BAJO: `VISTA_LISTADO`.
- Una clase por archivo, una responsabilidad por clase (controlador / servicio / repositorio).
- Comentarios Javadoc en cada clase y en los metodos publicos.

## Como ejecutarlo

Requisitos: JDK 17 o superior, Maven 3.9 y MySQL con la base `papeleria_inventario` cargada.

1. Copiar `src/main/resources/application.properties.ejemplo` como
   `src/main/resources/application.properties` y escribir la clave de MySQL
   (ese archivo no se sube a GitHub).
2. Desde la carpeta `papeleria-spring`: `mvn spring-boot:run`
3. Abrir <http://localhost:8080/>.
