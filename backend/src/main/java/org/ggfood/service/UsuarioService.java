package org.ggfood.service;

import org.ggfood.domain.Cliente;
import org.ggfood.domain.Usuario;
import org.ggfood.dto.UsuarioDTO;
import org.ggfood.dto.UsuarioUpdateDTO;
import org.ggfood.repository.ClienteRepository;
import org.ggfood.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public UsuarioDTO registrarNovoCliente(Usuario usuario) {
        usuario.setSenha(passwordEncoder.encode(usuario.getSenha()));
        usuario.setPerfis(Set.of("CLIENTE"));
        Usuario usuarioSalvo = usuarioRepository.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setUsuario(usuarioSalvo);
        clienteRepository.save(cliente);

        return toDTO(usuarioSalvo);
    }

    @Transactional
    public UsuarioDTO atualizarInformacoes(Long usuarioId, UsuarioUpdateDTO dto) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));
        
        usuario.setNome(dto.getNome());
        usuario.setEmail(dto.getEmail());
        
        Cliente cliente = clienteRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado."));
        
        cliente.setTelefone(dto.getTelefone());

        clienteRepository.save(cliente);
        Usuario usuarioAtualizado = usuarioRepository.save(usuario);
        return toDTO(usuarioAtualizado);
    }

    @Transactional
    public void alterarSenha(Long usuarioId, String senhaAtual, String novaSenha) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));

        if (!passwordEncoder.matches(senhaAtual, usuario.getSenha())) {
            throw new IllegalStateException("Senha atual não confere.");
        }

        usuario.setSenha(passwordEncoder.encode(novaSenha));
        usuarioRepository.save(usuario);
    }

    // Método de conversão
    private UsuarioDTO toDTO(Usuario usuario) {
        UsuarioDTO dto = new UsuarioDTO();
        dto.setId(usuario.getId());
        dto.setNome(usuario.getNome());
        dto.setEmail(usuario.getEmail());
        return dto;
    }
}
