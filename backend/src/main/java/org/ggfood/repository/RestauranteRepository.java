package org.ggfood.repository;

import org.ggfood.domain.Restaurante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RestauranteRepository extends JpaRepository<Restaurante, Long> {

    List<Restaurante> findByDonoIdAndAtivoTrue(Long donoId);

    List<Restaurante> findByDonoIdAndAtivoFalse(Long donoId);

    List<Restaurante> findAllByAtivoTrue();

    Optional<Restaurante> findByIdAndAtivoTrue(Long id);
}
