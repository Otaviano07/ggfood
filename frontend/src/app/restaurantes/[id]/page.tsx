"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import api from '../../../services/api';
import { useCart } from '../../../contexts/CartContext'; // Importar o useCart
import styles from './RestauranteDetalhes.module.scss';

interface Categoria {
  id: number;
  nome: string;
}

interface Produto {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  categoria: Categoria;
  restaurante: { id: number; nome: string }; // Adicionado para o contexto do carrinho
}

interface Restaurante {
  id: number;
  nome: string;
  descricao: string;
}

export default function RestauranteDetalhesPage() {
  const params = useParams();
  const restauranteId = params.id as string;
  const { addToCart } = useCart(); // Pegar a função addToCart

  const [restaurante, setRestaurante] = useState<Restaurante | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const restauranteResponse = await api.get<Restaurante>(`/restaurantes/${restauranteId}`);
        setRestaurante(restauranteResponse.data);

        // ALTERADO: A URL agora segue o padrão RESTful /restaurantes/{id}/produtos
        const produtosResponse = await api.get<Produto[]>(`/restaurantes/${restauranteId}/produtos`);
        setProdutos(produtosResponse.data);

      } catch (err) {
        setError('Não foi possível carregar os detalhes do restaurante ou seus produtos.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (restauranteId) {
      fetchData();
    }
  }, [restauranteId]);

  if (loading) {
    return <main className={styles.container}><p>Carregando cardápio...</p></main>;
  }

  if (error) {
    return <main className={styles.container}><p>{error}</p></main>;
  }

  if (!restaurante) {
    return <main className={styles.container}><p>Restaurante não encontrado.</p></main>;
  }

  const produtosPorCategoria = produtos.reduce((acc, produto) => {
    const categoriaNome = produto.categoria.nome;
    if (!acc[categoriaNome]) {
      acc[categoriaNome] = [];
    }
    acc[categoriaNome].push(produto);
    return acc;
  }, {} as Record<string, Produto[]>);

  return (
    <main className={styles.container}>
      <div className={styles.restauranteHeader}>
        <h1>{restaurante.nome}</h1>
        <p>{restaurante.descricao}</p>
      </div>

      <div className={styles.cardapio}>
        {Object.keys(produtosPorCategoria).length > 0 ? (
          Object.keys(produtosPorCategoria).map(categoriaNome => (
            <div key={categoriaNome} className={styles.categoriaSection}>
              <h2>{categoriaNome}</h2>
              <div className={styles.produtosGrid}>
                {produtosPorCategoria[categoriaNome].map(produto => (
                  <div key={produto.id} className={styles.produtoCard}>
                    <h3>{produto.nome}</h3>
                    <p>{produto.descricao}</p>
                    <p className={styles.preco}>R$ {produto.preco.toFixed(2)}</p>
                    {/* Botão agora funcional */}
                    <button onClick={() => addToCart(produto)} className={styles.adicionarBtn}>Adicionar</button>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p>Nenhum produto disponível neste restaurante.</p>
        )}
      </div>
    </main>
  );
}
