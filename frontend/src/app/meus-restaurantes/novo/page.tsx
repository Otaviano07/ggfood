"use client";

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../services/api';
import styles from '../form.module.scss'; // Estilo de formulário reutilizável

export default function NovoRestaurantePage() {
  const [nome, setNome] = useState('');
  const [taxaFrete, setTaxaFrete] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await api.post('/restaurantes', {
        nome,
        taxaFrete: parseFloat(taxaFrete),
      });
      router.push('/meus-restaurantes');
    } catch (err) {
      setError('Ocorreu um erro ao criar o restaurante.');
      console.error(err);
    }
  };

  return (
    <main className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Criar Novo Restaurante</h1>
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

        <button type="submit" className={styles.button}>Criar Restaurante</button>
      </form>
    </main>
  );
}
