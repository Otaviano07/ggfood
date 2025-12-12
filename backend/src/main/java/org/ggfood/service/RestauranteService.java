package org.ggfood.service;

import org.ggfood.domain.Restaurante;
import org.ggfood.domain.Usuario;
import org.ggfood.dto.RestauranteCreateDTO;
import org.ggfood.dto.RestauranteDTO;
import org.ggfood.repository.RestauranteRepository;
import org.ggfood.repository.UsuarioRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RestauranteService {

    @Autowired
    private RestauranteRepository restauranteRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public List<RestauranteDTO> listarTodos() {
        return restauranteRepository.findAllByAtivoTrue().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // RENOMEADO: De "buscarPorId" para "buscarAtivoPorId".
    // Objetivo: Deixar claro que este método aplica filtro de status.
    public Optional<RestauranteDTO> buscarAtivoPorId(Long id) {
        return restauranteRepository.findByIdAndAtivoTrue(id).map(this::toDTO);
    }

    // RENOMEADO: De "buscarPorIdComInativos" para "buscarPorId".
    // Objetivo: Seguir o padrão JPA. Buscar por ID traz o registro, independente do status.
    public Optional<RestauranteDTO> buscarPorId(Long id) {
        return restauranteRepository.findById(id).map(this::toDTO);
    }

    // NOVO MÉTODO: Retorna a ENTIDADE.
    // Objetivo: Permitir que outros Services (como PedidoService) façam validações e manipulações.
    public Restaurante getRestauranteComInativos(Long restauranteId) {
        return restauranteRepository.findById(restauranteId)
                .orElseThrow(() -> new RuntimeException("Restaurante não encontrado."));
    }

    public List<RestauranteDTO> listarPorDono(Long usuarioId) {
        return restauranteRepository.findByDonoIdAndAtivoTrue(usuarioId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<RestauranteDTO> listarInativosPorDono(Long usuarioId) {
        return restauranteRepository.findByDonoIdAndAtivoFalse(usuarioId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public RestauranteDTO criar(RestauranteCreateDTO dto, Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        usuario.getPerfis().add("RESTAURANTE");
        usuarioRepository.save(usuario);

        Restaurante restaurante = toEntity(dto);
        restaurante.setDono(usuario);
        return toDTO(restauranteRepository.save(restaurante));
    }

    @Transactional
    public RestauranteDTO atualizar(Long restauranteId, RestauranteCreateDTO dto, Long usuarioId) {
        Restaurante restauranteNoBanco = restauranteRepository.findById(restauranteId)
                .orElseThrow(() -> new RuntimeException("Restaurante não encontrado."));

        verificarDono(restauranteNoBanco, usuarioId);

        BeanUtils.copyProperties(dto, restauranteNoBanco, "id", "dono", "ativo");
        return toDTO(restauranteRepository.save(restauranteNoBanco));
    }

    @Transactional
    public void deletar(Long restauranteId, Long usuarioId) {
        Restaurante restaurante = restauranteRepository.findById(restauranteId)
                .orElseThrow(() -> new RuntimeException("Restaurante não encontrado."));

        verificarDono(restaurante, usuarioId);

        restaurante.setAtivo(false);
        restauranteRepository.save(restaurante);
    }

    @Transactional
    public void reativar(Long restauranteId, Long usuarioId) {
        Restaurante restaurante = restauranteRepository.findById(restauranteId)
                .orElseThrow(() -> new RuntimeException("Restaurante não encontrado."));

        verificarDono(restaurante, usuarioId);

        restaurante.setAtivo(true);
        restauranteRepository.save(restaurante);
    }
    
    public void verificarDono(Restaurante restaurante, Long usuarioId) {
        if (!restaurante.getDono().getId().equals(usuarioId)) {
            throw new AccessDeniedException("Você não tem permissão para modificar este restaurante.");
        }
    }

    // Métodos auxiliares de conversão (mantidos privados ou protected se não forem usados fora)
    private RestauranteDTO toDTO(Restaurante restaurante) {
        RestauranteDTO dto = new RestauranteDTO();
        BeanUtils.copyProperties(restaurante, dto);
        return dto;
    }

    private Restaurante toEntity(RestauranteCreateDTO dto) {
        Restaurante restaurante = new Restaurante();
        BeanUtils.copyProperties(dto, restaurante);
        return restaurante;
    }
}
