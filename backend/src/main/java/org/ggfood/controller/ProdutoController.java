package org.ggfood.controller;

import org.ggfood.dto.ProdutoCreateDTO;
import org.ggfood.dto.ProdutoDTO;
import org.ggfood.security.SecurityUtils;
import org.ggfood.service.ProdutoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/restaurantes/{restauranteId}/produtos")
public class ProdutoController {

    @Autowired
    private ProdutoService produtoService;

    @Autowired
    private SecurityUtils securityUtils;

    @GetMapping
    public List<ProdutoDTO> listar(@PathVariable Long restauranteId) {
        return produtoService.listarPorRestaurante(restauranteId);
    }

    @GetMapping("/{produtoId}")
    public ResponseEntity<ProdutoDTO> buscar(@PathVariable Long produtoId) {
        return produtoService.buscarPorId(produtoId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProdutoDTO adicionar(@PathVariable Long restauranteId, @RequestBody ProdutoCreateDTO dto) {
        return produtoService.criar(dto, getUsuarioIdLogado(), restauranteId);
    }

    @PutMapping("/{produtoId}")
    public ProdutoDTO atualizar(@PathVariable Long produtoId, @RequestBody ProdutoCreateDTO dto) {
        return produtoService.atualizar(produtoId, dto, getUsuarioIdLogado());
    }

    @DeleteMapping("/{produtoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long produtoId) {
        produtoService.deletar(produtoId, getUsuarioIdLogado());
    }

    private Long getUsuarioIdLogado() {
        Long usuarioId = securityUtils.getUsuarioId();
        if (usuarioId == null) {
            throw new AccessDeniedException("Usuário não autenticado");
        }
        return usuarioId;
    }
}
