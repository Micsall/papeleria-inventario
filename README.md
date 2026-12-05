# Papelería – Software de gestión e inventario

Proyecto formativo del Tecnólogo en Análisis y Desarrollo de Software (SENA, ficha 3336137).
Aprendiz: Michel Alexandra Salcedo. Caso académico: software de inventario para una papelería.

## Contenido

| Carpeta o archivo | Descripción |
|---|---|
| `index.html`, `css/`, `js/` | Interfaz (front-end) en HTML, CSS y JavaScript. Funciona con datos de ejemplo guardados en el navegador. |
| `sql/` | Scripts de la base de datos MySQL: estructura, reglas con triggers, datos iniciales, consultas y pruebas. |
| `docs/` | Informes técnicos: plan de trabajo y versionamiento (EV01), estándares de codificación (EV02), Git local y remoto (EV03) y componentes del software. |

## Cómo ejecutar la interfaz

1. Descargue o clone el repositorio.
2. Abra `index.html` en el navegador (o use la extensión Live Server de Visual Studio Code).

## Cómo cargar la base de datos

En MySQL Workbench, ejecute en orden los archivos de la carpeta `sql/`:
`01_estructura_papeleria.sql`, `02_reglas_triggers.sql` y `03_datos_iniciales.sql`.
El archivo `papeleria_script_completo.sql` reúne todo en un solo script.

## Herramientas

Visual Studio Code · Git y GitHub · MySQL y MySQL Workbench · Node.js (servidor, en construcción).
