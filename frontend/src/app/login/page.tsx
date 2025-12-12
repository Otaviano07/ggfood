"use client";

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import styles from './Login.module.scss';

// Interface para a resposta do login (apenas token)
interface LoginResponse {
  accessToken: string;
}

// Interface para os dados do usuário vindos de /auth/me
interface UserResponse {
  id: number;
  nome: string;
  email: string;
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      // 1. Fazer login para obter o token
      const loginResponse = await api.post<LoginResponse>('/auth/login', {
        email,
        senha,
      });
      
      const token = loginResponse.data.accessToken; 

      // 2. Configurar o token no header para a próxima requisição
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // 3. Buscar os dados do usuário logado usando o endpoint /auth/me
      const userResponse = await api.get<UserResponse>('/auth/me');
      const userData = userResponse.data;

      // Mapear os dados para o formato esperado pelo contexto
      const userForContext = {
        id: userData.id.toString(),
        name: userData.nome,
        email: userData.email
      };
      
      // 4. Atualizar o contexto
      login(userForContext, token); 
      
      router.push('/'); 
    } catch (err: any) {
      localStorage.removeItem('authToken');
      delete api.defaults.headers.common['Authorization'];

      if (err.response && err.response.status === 401) {
        setError('Email ou senha inválidos. Por favor, tente novamente.');
      } else {
        setError('Ocorreu um erro ao tentar fazer login. Tente novamente.');
      }
      console.error(err);
    }
  };

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Login</h1>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.inputGroup}>
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="password">Senha</label>
          <input
            type="password"
            id="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </div>
        <button type="submit" className={styles.button}>Entrar</button>
        <p className={styles.link}>
          Não tem uma conta? <Link href="/register">Cadastre-se</Link>
        </p>
      </form>
    </div>
  );
}
