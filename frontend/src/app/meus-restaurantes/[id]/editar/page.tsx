"use client";

import { useState, useEffect, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../../services/api';
import styles from '../../form.module.scss'; // Reutilizando o estilo

interface Restaurante {
  id: number;
  nome: string;
  taxaFrete: number;
}

export default function EditarRestaurantePage() {
  const params = useParams();
  const id = params.id;
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [taxaFrete, setTaxaFrete] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRestaurante = async () => {
      try {
        const response = await api.get<Restaurante>(`/restaurantes/${id}`);
        setNome(response.data.nome);
        setTaxaFrete(response.data.taxaFrete.toString());
      } catch (err) {
        setError('Erro ao carregar dados do restaurante.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRestaurante();
    }
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await api.put(`/restaurantes/${id}`, {
        nome,
        taxaFrete: parseFloat(taxaFrete),
      });
      router.push('/meus-restaurantes');
    } catch (err) {
      setError('Erro ao atualizar o restaurante.');
      console.error(err);
    }
  };

  if (loading) return <main className={styles.container}><p>Carregando...</p></main>;

  return (
    <main className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Editar Restaurante</h1>
        {error && <p className={styles.error}>{error}</p>}
        
        <div className={styles.inputGroup}>
          <label htmlFor="nome">Nome do Restaurante</label>
          <input
            type="text"
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="taxaFrete">Taxa de Frete</label>
          <input
            type="number"
            id="taxaFrete"
            value={taxaFrete}
            onChange={(e) => setTaxaFrete(e.target.value)}
            step="0.01"
            min="0"
            required
          />
        </div>

        <button type="submit" className={styles.button}>Salvar Alterações</button>
      </form>
    </main>
  );
}
