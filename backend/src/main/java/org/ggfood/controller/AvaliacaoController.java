package org.ggfood.controller;

import org.ggfood.domain.Avaliacao;
import org.ggfood.domain.Usuario;
import org.ggfood.service.AvaliacaoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/avaliacoes")
public class AvaliacaoController {

    @Autowired
    private AvaliacaoService avaliacaoService;

    @GetMapping
    public List<Avaliacao> listar() {
        return avaliacaoService.listarTodas();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Avaliacao adicionar(@RequestBody Avaliacao avaliacao, @AuthenticationPrincipal Usuario usuario) {
        // O ID do cliente é o mesmo que o ID do usuário logado.
        return avaliacaoService.salvar(avaliacao, usuario.getId());
    }
}
