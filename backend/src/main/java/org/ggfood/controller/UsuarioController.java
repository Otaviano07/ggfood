package org.ggfood.controller;

import org.ggfood.domain.Usuario;
import org.ggfood.dto.SenhaUpdateDTO;
import org.ggfood.dto.UsuarioDTO;
import org.ggfood.dto.UsuarioUpdateDTO;
import org.ggfood.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/registrar")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioDTO registrar(@RequestBody Usuario usuario) {
        return usuarioService.registrarNovoCliente(usuario);
    }

    @PutMapping("/me")
    public UsuarioDTO updateMyInfo(@AuthenticationPrincipal Usuario usuario, @RequestBody UsuarioUpdateDTO dto) {
        return usuarioService.atualizarInformacoes(usuario.getId(), dto);
    }

    @PutMapping("/me/alterar-senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void alterarSenha(@AuthenticationPrincipal Usuario usuario, @RequestBody SenhaUpdateDTO dto) {
        usuarioService.alterarSenha(usuario.getId(), dto.getSenhaAtual(), dto.getNovaSenha());
    }
}
