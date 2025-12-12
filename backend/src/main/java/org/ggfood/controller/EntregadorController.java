package org.ggfood.controller;

import org.ggfood.domain.Entregador;
import org.ggfood.service.EntregadorService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/entregadores")
public class EntregadorController {

    @Autowired
    private EntregadorService entregadorService;

    @GetMapping
    public List<Entregador> listar() {
        return entregadorService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Entregador> buscar(@PathVariable Long id) {
        Optional<Entregador> entregador = entregadorService.buscarPorId(id);
        return entregador.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Entregador adicionar(@RequestBody Entregador entregador) {
        return entregadorService.salvar(entregador);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Entregador> atualizar(@PathVariable Long id, @RequestBody Entregador entregador) {
        Optional<Entregador> entregadorAtual = entregadorService.buscarPorId(id);

        if (entregadorAtual.isPresent()) {
            BeanUtils.copyProperties(entregador, entregadorAtual.get(), "id");
            Entregador entregadorSalvo = entregadorService.salvar(entregadorAtual.get());
            return ResponseEntity.ok(entregadorSalvo);
        }

        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (entregadorService.buscarPorId(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        entregadorService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
