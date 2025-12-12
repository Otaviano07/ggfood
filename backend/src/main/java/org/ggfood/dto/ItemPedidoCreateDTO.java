package org.ggfood.dto;

import lombok.Data;

@Data
public class ItemPedidoCreateDTO {
    private Long produtoId;
    private Integer quantidade;
    private String observacao;
}
