package org.ggfood.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProdutoCreateDTO {
    private String nome;
    private String descricao;
    private BigDecimal preco;
    private Long categoriaId;
}
