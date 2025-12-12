"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../services/api';
import styles from './Gerenciar.module.scss';

interface Produto {
  id: number;
  nome: string;
  preco: number;
  ativo: boolean;
}

interface Restaurante {
  id: number;
  nome: string;
}

export default function GerenciarRestaurantePage() {
  const params = useParams();
  const restauranteId = params.id as string;
  
  const [restaurante, setRestaurante] = useState<Restaurante | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [restauranteRes, produtosRes] = await Promise.all([
        // CORRIGIDO: A busca de restaurante deve usar o endpoint de detalhes para incluir inativos, se necessário.
        api.get<Restaurante>(`/restaurantes/${restauranteId}/details`),
        // CORRIGIDO: A busca de produtos agora usa a rota aninhada.
        api.get<Produto[]>(`/restaurantes/${restauranteId}/produtos`)
      ]);
      setRestaurante(restauranteRes.data);
      setProdutos(produtosRes.data);
    } catch (err) {
      setError('Erro ao carregar dados do restaurante ou produtos.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restauranteId) {
      fetchData();
    }
  }, [restauranteId]);

  const handleExcluir = async (produtoId: number) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      try {
        // CORRIGIDO: A exclusão agora usa a rota aninhada.
        await api.delete(`/restaurantes/${restauranteId}/produtos/${produtoId}`);
        fetchData(); // Recarrega a lista
      } catch (err) {
        setError('Erro ao excluir o produto.');
      }
    }
  };

  if (loading) return <main className={styles.container}><p>Carregando...</p></main>;
  if (error) return <main className={styles.container}><p className={styles.error}>{error}</p></main>;

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1>Gerenciar: {restaurante?.nome}</h1>
        <div>
          <Link href={`/meus-restaurantes/${restauranteId}/editar`} className={styles.actionBtn}>
            Editar Restaurante
          </Link>
          <Link href={`/meus-restaurantes/${restauranteId}/produtos/novo`} className={styles.novoBtn}>
            Adicionar Produto
          </Link>
        </div>
      </div>

      <div className={styles.list}>
        <h2>Produtos Cadastrados</h2>
        {produtos.length > 0 ? (
          produtos.map(produto => (
            <div key={produto.id} className={styles.produtoCard}>
              <div className={styles.info}>
                <h3>{produto.nome}</h3>
                <p>Preço: R$ {produto.preco.toFixed(2)}</p>
              </div>
              <div className={styles.actions}>
                <Link href={`/meus-restaurantes/${restauranteId}/produtos/${produto.id}/editar`} className={styles.actionBtn}>
                  Editar
                </Link>
                <button onClick={() => handleExcluir(produto.id)} className={`${styles.actionBtn} ${styles.excluirBtn}`}>
                  Excluir
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>Nenhum produto cadastrado.</p>
        )}
      </div>
    </main>
  );
}
