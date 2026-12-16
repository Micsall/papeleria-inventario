package com.sena.papeleria.repositorio;

import com.sena.papeleria.modelo.Categoria;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio de categorias. Al extender JpaRepository, Spring crea solo
 * las operaciones basicas (guardar, buscar, listar, eliminar) sin escribir SQL.
 */
public interface CategoriaRepository extends JpaRepository<Categoria, Integer> {

    /** Spring genera la consulta a partir del nombre del metodo. */
    List<Categoria> findAllByOrderByNombreAsc();
}
