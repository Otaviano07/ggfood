package org.ggfood.service;

import org.ggfood.domain.Avaliacao;
import org.ggfood.domain.Pedido;
import org.ggfood.domain.StatusPedido;
import org.ggfood.repository.AvaliacaoRepository;
import org.ggfood.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AvaliacaoService {

    @Autowired
    private AvaliacaoRepository avaliacaoRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    public List<Avaliacao> listarTodas() {
        return avaliacaoRepository.findAll();
    }

    @Transactional
    public Avaliacao salvar(Avaliacao avaliacao, Long clienteId) {
        Long pedidoId = avaliacao.getPedido().getId();
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado."));

        if (!pedido.getCliente().getId().equals(clienteId)) {
            throw new IllegalStateException("Este pedido não pertence ao cliente logado.");
        }

        if (pedido.getStatus() != StatusPedido.ENTREGUE) {
            throw new IllegalStateException("Só é possível avaliar pedidos entregues.");
        }

        if (avaliacaoRepository.existsByPedidoId(pedido.getId())) { // Correção aqui
             throw new IllegalStateException("Este pedido já foi avaliado.");
        }

        avaliacao.setPedido(pedido);
        return avaliacaoRepository.save(avaliacao);
    }
}
