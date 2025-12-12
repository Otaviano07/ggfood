"use client";

import { useState, useEffect, FormEvent } from 'react';
import api from '../../services/api';
import styles from './MinhasInformacoes.module.scss';
import { useAuth } from '../../contexts/AuthContext';

interface UserData {
  nome: string;
  email: string;
  telefone: string;
}

export default function MinhasInformacoesPage() {
  const { user, login } = useAuth();
  
  // Inicializa o formulário com os dados do contexto para evitar erros
  const [formData, setFormData] = useState<UserData>({ 
    nome: user?.name || '', 
    email: user?.email || '', 
    telefone: '' 
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserPhone = async () => {
      if (!user) {
        setLoading(false);
        setError("Usuário não autenticado.");
        return;
      }
      try {
        // Busca apenas o telefone, que não está no contexto
        const response = await api.get('/clientes/me');
        const { telefone } = response.data;
        
        // Atualiza o formulário com o telefone, mantendo nome e email do contexto
        setFormData(prev => ({
          ...prev,
          telefone: telefone || '',
        }));
      } catch (err) {
        setError('Não foi possível carregar suas informações.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserPhone();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!window.confirm('Deseja realmente alterar suas informações?')) {
      return;
    }

    try {
      const response = await api.put('/usuarios/me', formData);
      
      if (user) {
        const updatedUser = { ...user, name: response.data.nome, email: response.data.email };
        const token = localStorage.getItem('authToken');
        if (token) {
          login(updatedUser, token);
        }
      }

      setSuccess('Informações atualizadas com sucesso!');
    } catch (err) {
      setError('Ocorreu um erro ao atualizar suas informações.');
      console.error(err);
    }
  };

  if (loading) {
    return <main className={styles.container}><p>Carregando...</p></main>;
  }

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Minhas Informações</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <p className={styles.error}>{error}</p>}
        {success && <p className={styles.success}>{success}</p>}
        
        <div className={styles.inputGroup}>
          <label htmlFor="nome">Nome Completo</label>
          <input
            type="text"
            id="nome"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="telefone">Telefone</label>
          <input
            type="tel"
            id="telefone"
            name="telefone"
            value={formData.telefone}
            onChange={handleChange}
            placeholder="(XX) XXXXX-XXXX"
          />
        </div>

        <button type="submit" className={styles.button}>Salvar Alterações</button>
      </form>
    </main>
  );
}
