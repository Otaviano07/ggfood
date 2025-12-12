package org.ggfood.service;

import org.ggfood.domain.Endereco;
import org.ggfood.domain.Usuario;
import org.ggfood.repository.EnderecoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EnderecoService {

    @Autowired
    private EnderecoRepository enderecoRepository;

    public List<Endereco> listarPorUsuario(Long usuarioId) {
        // Atualizado para buscar apenas endereços ativos
        return enderecoRepository.findByUsuarioIdAndAtivoTrue(usuarioId);
    }

    @Transactional
    public Endereco salvar(Endereco endereco, Long usuarioId) {
        Usuario usuario = new Usuario();
        usuario.setId(usuarioId);
        endereco.setUsuario(usuario);
        return enderecoRepository.save(endereco);
    }

    @Transactional
    public void deletar(Long enderecoId, Long usuarioId) {
        Endereco endereco = enderecoRepository.findById(enderecoId)
                .orElseThrow(() -> new RuntimeException("Endereço não encontrado."));

        if (!endereco.getUsuario().getId().equals(usuarioId)) {
            throw new IllegalStateException("Você não tem permissão para excluir este endereço.");
        }

        // Implementa a exclusão lógica
        endereco.setAtivo(false);
        enderecoRepository.save(endereco);
    }
}
