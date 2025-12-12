package org.ggfood.service;

import org.ggfood.domain.Categoria;
import org.ggfood.domain.Produto;
import org.ggfood.domain.Restaurante;
import org.ggfood.dto.CategoriaDTO;
import org.ggfood.dto.ProdutoCreateDTO;
import org.ggfood.dto.ProdutoDTO;
import org.ggfood.repository.CategoriaRepository;
import org.ggfood.repository.ProdutoRepository;
import org.ggfood.repository.RestauranteRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ProdutoService {

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private RestauranteService restauranteService;

    @Autowired
    private RestauranteRepository restauranteRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    public List<ProdutoDTO> listarTodos() {
        return produtoRepository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<ProdutoDTO> listarPorRestaurante(Long restauranteId) {
        return produtoRepository.findByRestauranteId(restauranteId).stream().map(this::toDTO).collect(Collectors.toList());
    }

    public Optional<ProdutoDTO> buscarPorId(Long id) {
        return produtoRepository.findById(id).map(this::toDTO);
    }

    @Transactional
    public ProdutoDTO criar(ProdutoCreateDTO dto, Long usuarioId, Long restauranteId) {
        Restaurante restaurante = restauranteRepository.findById(restauranteId)
                .orElseThrow(() -> new RuntimeException("Restaurante não encontrado"));
        restauranteService.verificarDono(restaurante, usuarioId);

        Produto produto = toEntity(dto);
        produto.setRestaurante(restaurante);
        produto.setAtivo(true); // Garante que o produto seja criado como ativo

        return toDTO(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoDTO atualizar(Long produtoId, ProdutoCreateDTO dto, Long usuarioId) {
        Produto produtoNoBanco = produtoRepository.findById(produtoId)
                .orElseThrow(() -> new RuntimeException("Produto não encontrado."));

        restauranteService.verificarDono(produtoNoBanco.getRestaurante(), usuarioId);

        BeanUtils.copyProperties(dto, produtoNoBanco, "id", "restaurante", "ativo");

        if (dto.getCategoriaId() != null) {
            Categoria categoria = categoriaRepository.findById(dto.getCategoriaId())
                    .orElseThrow(() -> new RuntimeException("Categoria não encontrada"));
            produtoNoBanco.setCategoria(categoria);
        }

        return toDTO(produtoRepository.save(produtoNoBanco));
    }

    @Transactional
    public void deletar(Long produtoId, Long usuarioId) {
        Produto produto = produtoRepository.findById(produtoId)
                .orElseThrow(() -> new RuntimeException("Produto não encontrado."));
        
        restauranteService.verificarDono(produto.getRestaurante(), usuarioId);

        produtoRepository.deleteById(produtoId);
    }

    private ProdutoDTO toDTO(Produto produto) {
        ProdutoDTO dto = new ProdutoDTO();
        BeanUtils.copyProperties(produto, dto);
        
        if (produto.getCategoria() != null) {
            CategoriaDTO categoriaDTO = new CategoriaDTO();
            BeanUtils.copyProperties(produto.getCategoria(), categoriaDTO);
            dto.setCategoria(categoriaDTO);
        }
        
        return dto;
    }

    private Produto toEntity(ProdutoCreateDTO dto) {
        Produto produto = new Produto();
        BeanUtils.copyProperties(dto, produto);
        
        if (dto.getCategoriaId() != null) {
            Categoria categoria = categoriaRepository.findById(dto.getCategoriaId())
                    .orElseThrow(() -> new RuntimeException("Categoria não encontrada"));
            produto.setCategoria(categoria);
        }

        return produto;
    }
}
