package org.ggfood.service;

import org.ggfood.domain.*;
import org.ggfood.dto.*;
import org.ggfood.repository.*;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private RestauranteService restauranteService;

    @Autowired
    private RestauranteRepository restauranteRepository;

    @Autowired
    private FormaPagamentoRepository formaPagamentoRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private EnderecoRepository enderecoRepository;

    public List<PedidoDTO> listarPorCliente(Long clienteId) {
        return pedidoRepository.findAllByClienteId(clienteId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<PedidoDTO> listarPorRestauranteEStatus(Long restauranteId, StatusPedido status, Long usuarioId) {
        Restaurante restaurante = restauranteService.getRestauranteComInativos(restauranteId);
        restauranteService.verificarDono(restaurante, usuarioId);
        return pedidoRepository.findByRestauranteIdAndStatus(restauranteId, status).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public Optional<PedidoDTO> buscarPorId(Long pedidoId) {
        return pedidoRepository.findByIdWithItens(pedidoId).map(this::toDTO);
    }

    @Transactional
    public PedidoDTO emitir(PedidoCreateDTO dto, Long usuarioId) {
        Pedido pedido = toEntity(dto);
        
        Cliente cliente = new Cliente();
        cliente.setId(usuarioId);
        pedido.setCliente(cliente);

        validarPedido(pedido);
        calcularValores(pedido);
        Pedido pedidoSalvo = pedidoRepository.save(pedido);
        
        confirmarPedido(pedidoSalvo.getId());
        return buscarPorId(pedidoSalvo.getId()).orElseThrow();
    }

    @Transactional
    public void confirmarPedido(Long pedidoId) {
        Pedido pedido = pedidoRepository.findById(pedidoId).orElseThrow(() -> new RuntimeException("Pedido não encontrado."));
        if (pedido.getStatus() != StatusPedido.CRIADO) {
            throw new IllegalStateException("Apenas pedidos com status CRIADO podem ser confirmados.");
        }
        pedido.setStatus(StatusPedido.CONFIRMADO);
        pedido.setDataConfirmacao(OffsetDateTime.now());
        pedidoRepository.save(pedido);
    }

    @Transactional
    public void aceitarPedido(Long pedidoId) {
        Pedido pedido = pedidoRepository.findById(pedidoId).orElseThrow(() -> new RuntimeException("Pedido não encontrado."));
        if (pedido.getStatus() != StatusPedido.CONFIRMADO) {
            throw new IllegalStateException("Apenas pedidos CONFIRMADOS podem ser aceitos.");
        }
        pedido.setStatus(StatusPedido.EM_PREPARO);
        pedidoRepository.save(pedido);
    }

    @Transactional
    public void despacharPedido(Long pedidoId) {
        Pedido pedido = pedidoRepository.findById(pedidoId).orElseThrow(() -> new RuntimeException("Pedido não encontrado."));
        if (pedido.getStatus() != StatusPedido.EM_PREPARO) {
            throw new IllegalStateException("Apenas pedidos EM PREPARO podem ser despachados.");
        }
        pedido.setStatus(StatusPedido.SAIU_PARA_ENTREGA);
        pedidoRepository.save(pedido);
    }

    @Transactional
    public void confirmarEntrega(Long pedidoId) {
        Pedido pedido = pedidoRepository.findById(pedidoId).orElseThrow(() -> new RuntimeException("Pedido não encontrado."));
        if (pedido.getStatus() != StatusPedido.SAIU_PARA_ENTREGA) {
            throw new IllegalStateException("Apenas pedidos que saíram para entrega podem ser confirmados como entregues.");
        }
        pedido.setStatus(StatusPedido.ENTREGUE);
        pedido.setDataEntrega(OffsetDateTime.now());
        pedidoRepository.save(pedido);
    }

    private void validarPedido(Pedido pedido) {
        Restaurante restaurante = restauranteRepository.findById(pedido.getRestaurante().getId())
                .orElseThrow(() -> new RuntimeException("Restaurante não encontrado."));
        pedido.setRestaurante(restaurante);

        FormaPagamento formaPagamento = formaPagamentoRepository.findById(pedido.getFormaPagamento().getId())
                .orElseThrow(() -> new RuntimeException("Forma de pagamento não encontrada."));
        pedido.setFormaPagamento(formaPagamento);

        Long clienteId = pedido.getCliente().getId();
        usuarioRepository.findById(clienteId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado."));

        Endereco endereco = enderecoRepository.findById(pedido.getEndereco().getId())
                .orElseThrow(() -> new RuntimeException("Endereço não encontrado."));
        
        if(!endereco.getUsuario().getId().equals(clienteId)) {
            throw new IllegalStateException("Endereço não pertence ao cliente.");
        }
        pedido.setEndereco(endereco);

        for (ItemPedido item : pedido.getItens()) {
            Produto produto = produtoRepository.findById(item.getProduto().getId())
                    .orElseThrow(() -> new RuntimeException("Produto não encontrado: " + item.getProduto().getId()));

            item.setProduto(produto);
            item.setPedido(pedido);
            item.setPrecoUnitario(produto.getPreco());
        }
    }

    private void calcularValores(Pedido pedido) {
        pedido.setTaxaFrete(pedido.getRestaurante().getTaxaFrete());

        double subtotal = pedido.getItens().stream().mapToDouble(item -> {
            double precoTotalItem = item.getPrecoUnitario().doubleValue() * item.getQuantidade();
            item.setPrecoTotal(BigDecimal.valueOf(precoTotalItem));
            return precoTotalItem;
        }).sum();

        pedido.setSubtotal(BigDecimal.valueOf(subtotal));
        pedido.setValorTotal(pedido.getSubtotal().add(pedido.getTaxaFrete()));
    }

    private PedidoDTO toDTO(Pedido pedido) {
        PedidoDTO dto = new PedidoDTO();
        BeanUtils.copyProperties(pedido, dto);
        
        RestauranteDTO restauranteDTO = new RestauranteDTO();
        BeanUtils.copyProperties(pedido.getRestaurante(), restauranteDTO);
        dto.setRestaurante(restauranteDTO);

        // CORRIGIDO: Adiciona o endereço ao DTO, se ele existir.
        if (pedido.getEndereco() != null) {
            EnderecoDTO enderecoDTO = new EnderecoDTO();
            BeanUtils.copyProperties(pedido.getEndereco(), enderecoDTO);
            dto.setEndereco(enderecoDTO);
        }

        List<ItemPedidoDTO> itensDTO = pedido.getItens().stream().map(item -> {
            ItemPedidoDTO itemDTO = new ItemPedidoDTO();
            BeanUtils.copyProperties(item, itemDTO);
            
            ProdutoDTO produtoDTO = new ProdutoDTO();
            BeanUtils.copyProperties(item.getProduto(), produtoDTO);
            
            if (item.getProduto().getCategoria() != null) {
                CategoriaDTO categoriaDTO = new CategoriaDTO();
                BeanUtils.copyProperties(item.getProduto().getCategoria(), categoriaDTO);
                produtoDTO.setCategoria(categoriaDTO);
            }
            
            itemDTO.setProduto(produtoDTO);
            
            return itemDTO;
        }).collect(Collectors.toList());
        
        dto.setItens(itensDTO);
        return dto;
    }

    private Pedido toEntity(PedidoCreateDTO dto) {
        Pedido pedido = new Pedido();
        
        Restaurante restaurante = new Restaurante();
        restaurante.setId(dto.getRestauranteId());
        pedido.setRestaurante(restaurante);
        
        Endereco endereco = new Endereco();
        endereco.setId(dto.getEnderecoId());
        pedido.setEndereco(endereco);
        
        FormaPagamento formaPagamento = new FormaPagamento();
        formaPagamento.setId(dto.getFormaPagamentoId());
        pedido.setFormaPagamento(formaPagamento);
        
        List<ItemPedido> itens = dto.getItens().stream().map(itemDTO -> {
            ItemPedido item = new ItemPedido();
            item.setQuantidade(itemDTO.getQuantidade());
            item.setObservacao(itemDTO.getObservacao());
            
            Produto produto = new Produto();
            produto.setId(itemDTO.getProdutoId());
            item.setProduto(produto);
            
            return item;
        }).collect(Collectors.toList());
        
        pedido.setItens(itens);
        return pedido;
    }
}
