package org.ggfood.controller;

import org.ggfood.domain.FormaPagamento;
import org.ggfood.service.FormaPagamentoService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/formas-pagamento")
public class FormaPagamentoController {

    @Autowired
    private FormaPagamentoService formaPagamentoService;

    @GetMapping
    public List<FormaPagamento> listar() {
        return formaPagamentoService.listarTodas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<FormaPagamento> buscar(@PathVariable Long id) {
        Optional<FormaPagamento> formaPagamento = formaPagamentoService.buscarPorId(id);
        return formaPagamento.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FormaPagamento adicionar(@RequestBody FormaPagamento formaPagamento) {
        return formaPagamentoService.salvar(formaPagamento);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FormaPagamento> atualizar(@PathVariable Long id, @RequestBody FormaPagamento formaPagamento) {
        Optional<FormaPagamento> formaPagamentoAtual = formaPagamentoService.buscarPorId(id);

        if (formaPagamentoAtual.isPresent()) {
            BeanUtils.copyProperties(formaPagamento, formaPagamentoAtual.get(), "id");
            FormaPagamento formaPagamentoSalva = formaPagamentoService.salvar(formaPagamentoAtual.get());
            return ResponseEntity.ok(formaPagamentoSalva);
        }

        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (formaPagamentoService.buscarPorId(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        formaPagamentoService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
