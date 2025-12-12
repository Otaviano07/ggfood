package org.ggfood.service;

import org.ggfood.domain.Entregador;
import org.ggfood.repository.EntregadorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class EntregadorService {

    @Autowired
    private EntregadorRepository entregadorRepository;

    public List<Entregador> listarTodos() {
        return entregadorRepository.findAll();
    }

    public Optional<Entregador> buscarPorId(Long id) {
        return entregadorRepository.findById(id);
    }

    @Transactional
    public Entregador salvar(Entregador entregador) {
        return entregadorRepository.save(entregador);
    }

    @Transactional
    public void deletar(Long id) {
        entregadorRepository.deleteById(id);
    }
}
