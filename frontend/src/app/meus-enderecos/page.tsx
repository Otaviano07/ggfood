"use client";

import { useState, useEffect, FormEvent } from 'react';
import api from '../../services/api';
import styles from './MeusEnderecos.module.scss';

interface Endereco {
  id: number;
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
}

const initialFormState = {
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  estado: '',
};

export default function MeusEnderecosPage() {
  const [enderecos, setEnderecos] = useState<Endereco[]>([]);
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEnderecos = async () => {
    try {
      const response = await api.get<Endereco[]>('/enderecos');
      setEnderecos(response.data);
    } catch (err) {
      setError('Não foi possível carregar seus endereços.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnderecos();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/enderecos', formData);
      setFormData(initialFormState); // Limpa o formulário
      fetchEnderecos(); // Recarrega a lista de endereços
    } catch (err) {
      setError('Ocorreu um erro ao adicionar o endereço.');
      console.error(err);
    }
  };

  const handleRemove = async (id: number) => {
    if (window.confirm('Deseja realmente remover este endereço?')) {
      try {
        await api.delete(`/enderecos/${id}`);
        fetchEnderecos(); // Recarrega a lista
      } catch (err) {
        setError('Ocorreu um erro ao remover o endereço.');
        console.error(err);
      }
    }
  };

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Meus Endereços</h1>
      
      <div className={styles.content}>
        <div className={styles.formSection}>
          <h2>Adicionar Novo Endereço</h2>
          <form onSubmit={handleSubmit}>
            {/* Campos do formulário */}
            <input name="cep" value={formData.cep} onChange={handleChange} placeholder="CEP" required />
            <input name="logradouro" value={formData.logradouro} onChange={handleChange} placeholder="Logradouro" required />
            <input name="numero" value={formData.numero} onChange={handleChange} placeholder="Número" required />
            <input name="complemento" value={formData.complemento} onChange={handleChange} placeholder="Complemento" />
            <input name="bairro" value={formData.bairro} onChange={handleChange} placeholder="Bairro" required />
            <input name="cidade" value={formData.cidade} onChange={handleChange} placeholder="Cidade" required />
            <input name="estado" value={formData.estado} onChange={handleChange} placeholder="Estado" required />
            <button type="submit">Adicionar Endereço</button>
          </form>
          {error && <p className={styles.error}>{error}</p>}
        </div>

        <div className={styles.listSection}>
          <h2>Endereços Cadastrados</h2>
          {loading ? <p>Carregando...</p> : (
            enderecos.length > 0 ? (
              <ul>
                {enderecos.map(end => (
                  <li key={end.id}>
                    <p>{`${end.logradouro}, ${end.numero} - ${end.bairro}, ${end.cidade} - ${end.estado}`}</p>
                    <button onClick={() => handleRemove(end.id)}>Remover</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Nenhum endereço cadastrado.</p>
            )
          )}
        </div>
      </div>
    </main>
  );
}
