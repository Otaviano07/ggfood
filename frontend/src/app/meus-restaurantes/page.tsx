"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import styles from './MeusRestaurantes.module.scss';

interface Restaurante {
  id: number;
  nome: string;
  taxaFrete: number;
  ativo: boolean;
}

export default function MeusRestaurantesPage() {
  const [restaurantesAtivos, setRestaurantesAtivos] = useState<Restaurante[]>([]);
  const [restaurantesInativos, setRestaurantesInativos] = useState<Restaurante[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInativos, setShowInativos] = useState(false);

  const fetchRestaurantes = async () => {
    try {
      setLoading(true);
      const ativosResponse = await api.get<Restaurante[]>('/restaurantes/meus-restaurantes');
      setRestaurantesAtivos(ativosResponse.data);
    } catch (err) {
      setError('Não foi possível carregar seus restaurantes.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInativos = async () => {
    try {
      const inativosResponse = await api.get<Restaurante[]>('/restaurantes/meus-restaurantes/inativos');
      setRestaurantesInativos(inativosResponse.data);
    } catch (err) {
      setError('Não foi possível carregar os restaurantes inativos.');
    }
  };

  useEffect(() => {
    fetchRestaurantes();
  }, []);

  useEffect(() => {
    if (showInativos) {
      fetchInativos();
    }
  }, [showInativos]);

  const handleDesativar = async (id: number) => {
    if (window.confirm('Tem certeza que deseja desativar este restaurante?')) {
      try {
        await api.delete(`/restaurantes/${id}`);
        fetchRestaurantes(); // Recarrega a lista de ativos
      } catch (err) {
        setError('Erro ao desativar o restaurante.');
      }
    }
  };

  const handleReativar = async (id: number) => {
    if (window.confirm('Deseja reativar este restaurante?')) {
      try {
        await api.put(`/restaurantes/${id}/reativar`);
        fetchRestaurantes(); // Recarrega a lista de ativos
        if (showInativos) {
          fetchInativos(); // Recarrega a lista de inativos
        }
      } catch (err) {
        setError('Erro ao reativar o restaurante.');
      }
    }
  };

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1>Meus Restaurantes</h1>
        <Link href="/meus-restaurantes/novo" className={styles.novoBtn}>
          Criar Novo Restaurante
        </Link>
      </div>

      {loading && <p>Carregando...</p>}
      {error && <p className={styles.error}>{error}</p>}
      
      {!loading && (
        <div className={styles.list}>
          <h3>Restaurantes Ativos</h3>
          {restaurantesAtivos.length > 0 ? (
            restaurantesAtivos.map(rest => (
              <div key={rest.id} className={styles.restauranteCard}>
                <div className={styles.info}>
                  <h2>{rest.nome}</h2>
                  <p>Taxa de Frete: R$ {rest.taxaFrete.toFixed(2)}</p>
                </div>
                <div className={styles.actions}>
                  {/* Botão agora leva para o Painel de Gerenciamento */}
                  <Link href={`/meus-restaurantes/${rest.id}/gerenciar`} className={styles.actionBtn}>
                    Gerenciar
                  </Link>
                  <button onClick={() => handleDesativar(rest.id)} className={`${styles.actionBtn} ${styles.desativarBtn}`}>
                    Desativar
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>Você não possui restaurantes ativos.</p>
          )}
        </div>
      )}

      <div className={styles.inativosSection}>
        <button onClick={() => setShowInativos(!showInativos)} className={styles.toggleInativosBtn}>
          {showInativos ? 'Ocultar Inativos' : 'Mostrar Restaurantes Inativos'}
        </button>
        {showInativos && (
          <div className={styles.list}>
            <h3>Restaurantes Inativos</h3>
            {restaurantesInativos.length > 0 ? (
              restaurantesInativos.map(rest => (
                <div key={rest.id} className={`${styles.restauranteCard} ${styles.inativoCard}`}>
                  <div className={styles.info}>
                    <h2>{rest.nome}</h2>
                    <p>Taxa de Frete: R$ {rest.taxaFrete.toFixed(2)}</p>
                  </div>
                  <div className={styles.actions}>
                    {/* Também permitimos gerenciar restaurantes inativos */}
                    <Link href={`/meus-restaurantes/${rest.id}/gerenciar`} className={styles.actionBtn}>
                      Gerenciar
                    </Link>
                    <button onClick={() => handleReativar(rest.id)} className={`${styles.actionBtn} ${styles.reativarBtn}`}>
                      Reativar
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p>Nenhum restaurante inativo encontrado.</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
