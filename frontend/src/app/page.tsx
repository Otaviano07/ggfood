"use client";

import { useState, useEffect } from 'react';
import api from '../services/api';
import RestauranteCard from '../components/RestauranteCard';
import styles from './Home.module.scss';
import { useCart } from '../contexts/CartContext';

// Interfaces
interface Restaurante {
  id: number;
  nome: string;
  descricao: string;
}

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
  restaurante: { id: number; nome: string };
}

export default function Home() {
  const [restaurantes, setRestaurantes] = useState<Restaurante[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        // 1. Buscar todos os restaurantes
        const restaurantesRes = await api.get<Restaurante[]>('/restaurantes');
        const listaRestaurantes = restaurantesRes.data;
        setRestaurantes(listaRestaurantes);

        // 2. Buscar produtos de CADA restaurante individualmente (já que não temos rota global)
        const promisesProdutos = listaRestaurantes.map(async (restaurante) => {
          try {
            const res = await api.get<Produto[]>(`/restaurantes/${restaurante.id}/produtos`);
            // Garantir que o objeto produto tenha os dados do restaurante (caso o backend não retorne aninhado nessa rota)
            return res.data.map(p => ({
              ...p,
              restaurante: p.restaurante || { id: restaurante.id, nome: restaurante.nome }
            }));
          } catch (err) {
            console.error(`Erro ao buscar produtos do restaurante ${restaurante.id}`, err);
            return [];
          }
        });

        // 3. Aguardar todas as requisições e juntar em uma única lista
        const resultados = await Promise.all(promisesProdutos);
        const todosProdutos = resultados.flat(); // "Achata" o array de arrays em um único array

        setProdutos(todosProdutos);

      } catch (err) {
        setError('Não foi possível carregar os dados da página inicial.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Agrupar produtos por categoria (Lógica mantida)
  const produtosPorCategoria = produtos.reduce((acc, produto) => {
    // Proteção caso o produto venha sem categoria
    const categoriaNome = produto.categoria?.nome || 'Sem Categoria';
    
    if (!acc[categoriaNome]) {
      acc[categoriaNome] = [];
    }
    acc[categoriaNome].push(produto);
    return acc;
  }, {} as Record<string, Produto[]>);

  if (loading) {
    return <main className={styles.container}><p>Carregando...</p></main>;
  }

  if (error) {
    return <main className={styles.container}><p>{error}</p></main>;
  }

  return (
    <main className={styles.container}>
      {/* Seções de Produtos por Categoria */}
      {Object.keys(produtosPorCategoria).map(categoriaNome => (
        <section key={categoriaNome} className={styles.categorySection}>
          <h2>{categoriaNome}</h2>
          <div className={styles.horizontalScroll}>
            {produtosPorCategoria[categoriaNome].map(produto => (
              <div key={produto.id} className={styles.produtoCard}>
                <h3>{produto.nome}</h3>
                <p className={styles.produtoPreco}>R$ {produto.preco.toFixed(2)}</p>
                <p className={styles.produtoRestaurante}>{produto.restaurante?.nome}</p>
                <button onClick={() => addToCart(produto)} className={styles.adicionarBtn}>
                  Adicionar
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Seção de Restaurantes */}
      <section className={styles.restaurantSection}>
        <h2>Restaurantes</h2>
        <div className={styles.grid}>
          {restaurantes.length > 0 ? (
            restaurantes.map(restaurante => (
              <RestauranteCard key={restaurante.id} restaurante={restaurante} />
            ))
          ) : (
            <p>Nenhum restaurante encontrado.</p>
          )}
        </div>
      </section>
    </main>
  );
}
