package org.ggfood.controller;

import org.ggfood.dto.RestauranteCreateDTO;
import org.ggfood.dto.RestauranteDTO;
import org.ggfood.security.SecurityUtils;
import org.ggfood.service.RestauranteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/restaurantes")
public class RestauranteController {

    @Autowired
    private RestauranteService restauranteService;

    @Autowired
    private SecurityUtils securityUtils;

    @GetMapping
    public List<RestauranteDTO> listar() {
        return restauranteService.listarTodos();
    }

    @GetMapping("/meus-restaurantes")
    public List<RestauranteDTO> meusRestaurantes() {
        return restauranteService.listarPorDono(getUsuarioIdLogado());
    }

    @GetMapping("/meus-restaurantes/inativos")
    public List<RestauranteDTO> meusRestaurantesInativos() {
        return restauranteService.listarInativosPorDono(getUsuarioIdLogado());
    }

    // AJUSTADO: Endpoint público para clientes. Só retorna restaurantes ativos.
    @GetMapping("/{id}")
    public ResponseEntity<RestauranteDTO> buscar(@PathVariable Long id) {
        return restauranteService.buscarAtivoPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // AJUSTADO: Endpoint para donos/gestão. Retorna o restaurante mesmo que inativo.
    @GetMapping("/{id}/details")
    public ResponseEntity<RestauranteDTO> buscarDetalhes(@PathVariable Long id) {
        return restauranteService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RestauranteDTO criar(@RequestBody RestauranteCreateDTO dto) {
        return restauranteService.criar(dto, getUsuarioIdLogado());
    }

    @PutMapping("/{id}")
    public RestauranteDTO atualizar(@PathVariable Long id, @RequestBody RestauranteCreateDTO dto) {
        return restauranteService.atualizar(id, dto, getUsuarioIdLogado());
    }

    @PutMapping("/{id}/reativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reativar(@PathVariable Long id) {
        restauranteService.reativar(id, getUsuarioIdLogado());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletar(@PathVariable Long id) {
        restauranteService.deletar(id, getUsuarioIdLogado());
    }

    private Long getUsuarioIdLogado() {
        Long usuarioId = securityUtils.getUsuarioId();
        if (usuarioId == null) {
            throw new AccessDeniedException("Usuário não autenticado");
        }
        return usuarioId;
    }
}
