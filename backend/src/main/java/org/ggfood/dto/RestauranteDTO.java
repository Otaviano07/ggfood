package org.ggfood.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RestauranteDTO {
    private Long id;
    private String nome;
    private BigDecimal taxaFrete;
    private boolean ativo;
}
