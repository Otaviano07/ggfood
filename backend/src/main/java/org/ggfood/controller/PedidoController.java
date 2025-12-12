package org.ggfood.controller;

import org.ggfood.domain.StatusPedido;
import org.ggfood.domain.Usuario;
import org.ggfood.dto.PedidoCreateDTO;
import org.ggfood.dto.PedidoDTO;
import org.ggfood.service.PedidoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pedidos")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;

    @GetMapping
    public List<PedidoDTO> listarPedidosCliente(@AuthenticationPrincipal Usuario usuario) {
        return pedidoService.listarPorCliente(usuario.getId());
    }

    @GetMapping("/por-restaurante/{restauranteId}")
    public List<PedidoDTO> listarPedidosRestaurante(
            @PathVariable Long restauranteId,
            @RequestParam StatusPedido status,
            @AuthenticationPrincipal Usuario usuario) {
        return pedidoService.listarPorRestauranteEStatus(restauranteId, status, usuario.getId());
    }

    @GetMapping("/{pedidoId}")
    public ResponseEntity<PedidoDTO> buscar(@PathVariable Long pedidoId) {
        return pedidoService.buscarPorId(pedidoId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoDTO emitir(@RequestBody PedidoCreateDTO dto, @AuthenticationPrincipal Usuario usuario) {
        return pedidoService.emitir(dto, usuario.getId());
    }

    @PostMapping("/{pedidoId}/aceitar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void aceitarPedido(@PathVariable Long pedidoId) {
        pedidoService.aceitarPedido(pedidoId);
    }

    @PostMapping("/{pedidoId}/despachar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void despacharPedido(@PathVariable Long pedidoId) {
        pedidoService.despacharPedido(pedidoId);
    }

    @PostMapping("/{pedidoId}/confirmar-entrega")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void confirmarEntrega(@PathVariable Long pedidoId) {
        pedidoService.confirmarEntrega(pedidoId);
    }
}
