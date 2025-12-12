package org.ggfood.repository;

import org.ggfood.domain.Endereco;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EnderecoRepository extends JpaRepository<Endereco, Long> {
    // Busca apenas os endereços ativos de um determinado usuário
    List<Endereco> findByUsuarioIdAndAtivoTrue(Long usuarioId);
}
