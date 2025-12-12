"use client";

import { useState, useEffect, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../../../../services/api';
import styles from '../../../../form.module.scss';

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
}

export default function EditarProdutoPage() {
  const params = useParams();
  const restauranteId = params.id;
  const produtoId = params.produtoId;
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // CORRIGIDO: A busca de produto agora usa a rota aninhada completa.
        const [produtoRes, categoriasRes] = await Promise.all([
          api.get<Produto>(`/restaurantes/${restauranteId}/produtos/${produtoId}`),
          api.get<Categoria[]>('/categorias')
        ]);
        
        const produto = produtoRes.data;
        setNome(produto.nome);
        setDescricao(produto.descricao);
        setPreco(produto.preco.toString());
        setCategoriaId(produto.categoria.id.toString());
        setCategorias(categoriasRes.data);

      } catch (err) {
        setError('Erro ao carregar dados.');
      } finally {
        setLoading(false);
      }
    };
    if (produtoId && restauranteId) { // Garante que ambos os IDs estão presentes
      fetchData();
    }
  }, [produtoId, restauranteId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      // CORRIGIDO: A atualização agora usa a rota aninhada completa.
      await api.put(`/restaurantes/${restauranteId}/produtos/${produtoId}`, {
        nome,
        descricao,
        preco: parseFloat(preco),
        categoriaId: parseInt(categoriaId),
      });
      router.push(`/meus-restaurantes/${restauranteId}/gerenciar`);
    } catch (err) {
      setError('Erro ao atualizar o produto.');
    }
  };

  if (loading) return <main className={styles.container}><p>Carregando...</p></main>;

  return (
    <main className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Editar Produto</h1>
        {error && <p className={styles.error}>{error}</p>}
        
        <div className={styles.inputGroup}>
          <label htmlFor="nome">Nome do Produto</label>
          <input type="text" id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="descricao">Descrição</label>
          <input type="text" id="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="preco">Preço</label>
          <input type="number" id="preco" value={preco} onChange={(e) => setPreco(e.target.value)} step="0.01" min="0" required />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="categoria">Categoria</label>
          <select id="categoria" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} required>
            <option value="" disabled>Selecione uma categoria</option>
            {categorias.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.nome}</option>
            ))}
          </select>
        </div>

        <button type="submit" className={styles.button}>Salvar Alterações</button>
      </form>
    </main>
  );
}
