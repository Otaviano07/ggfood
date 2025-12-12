package org.ggfood.repository;

import org.ggfood.domain.Pedido;
import org.ggfood.domain.StatusPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    @Query("from Pedido p " +
           "join fetch p.cliente " +
           "join fetch p.restaurante " +
           "join fetch p.formaPagamento " +
           "join fetch p.endereco " +
           "join fetch p.itens i " +
           "join fetch i.produto " +
           "where p.id = :id")
    Optional<Pedido> findByIdWithItens(Long id);

    @Query("from Pedido p join fetch p.cliente join fetch p.restaurante where p.cliente.id = :clienteId")
    List<Pedido> findAllByClienteId(Long clienteId);

    List<Pedido> findByRestauranteIdAndStatus(Long restauranteId, StatusPedido status);
}
