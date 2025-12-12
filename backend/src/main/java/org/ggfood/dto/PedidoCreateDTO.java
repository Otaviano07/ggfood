package org.ggfood.dto;

import lombok.Data;
import java.util.List;

@Data
public class PedidoCreateDTO {
    private Long restauranteId;
    private Long enderecoId;
    private Long formaPagamentoId;
    private List<ItemPedidoCreateDTO> itens;
}
