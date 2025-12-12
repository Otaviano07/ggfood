package org.ggfood.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RestauranteCreateDTO {
    private String nome;
    private BigDecimal taxaFrete;
}
