"use client";

import { useState, useEffect, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../../../services/api';
import styles from '../../../form.module.scss'; // Reutilizando o estilo de formulário

interface Categoria {
  id: number;
  nome: string;
}

export default function NovoProdutoPage() {
  const params = useParams();
  const restauranteId = params.id;
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategorias = async () => {
      try {
        const response = await api.get<Categoria[]>('/categorias');
        setCategorias(response.data);
      } catch (err) {
        setError('Erro ao carregar categorias.');
      }
    };
    fetchCategorias();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      // ALTERADO: URL e corpo da requisição ajustados para o padrão RESTful
      await api.post(`/restaurantes/${restauranteId}/produtos`, {
        nome,
        descricao,
        preco: parseFloat(preco),
        categoriaId: parseInt(categoriaId),
      });
      router.push(`/meus-restaurantes/${restauranteId}/gerenciar`);
    } catch (err) {
      setError('Erro ao criar o produto.');
      console.error(err);
    }
  };

  return (
    <main className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Adicionar Novo Produto</h1>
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

        <button type="submit" className={styles.button}>Adicionar Produto</button>
      </form>
    </main>
  );
}
