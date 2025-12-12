"use client";

import { useState, useEffect } from 'react';
import api from '../../services/api';
import styles from './MeusPedidos.module.scss';

// Interface para a lista inicial (sem detalhes lazy)
interface PedidoResumo {
  id: number;
  restaurante: { nome: string };
  valorTotal: number;
  status: string;
  dataCriacao: string;
}

// Interface para os detalhes completos de um pedido
interface PedidoDetalhado extends PedidoResumo {
  itens: {
    produto: { nome: string };
    quantidade: number;
  }[];
  endereco?: { // Marcar como opcional para segurança
    logradouro: string;
    numero: string;
    cidade: string;
  };
}

export default function MeusPedidosPage() {
  const [pedidos, setPedidos] = useState<PedidoResumo[]>([]);
  const [detalhesPedido, setDetalhesPedido] = useState<Record<number, PedidoDetalhado>>({});
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPedidos = async () => {
    try {
      const response = await api.get<PedidoResumo[]>('/pedidos');
      setPedidos(response.data.sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime()));
    } catch (err) {
      setError('Erro ao carregar seus pedidos.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  const toggleDetalhes = async (pedidoId: number) => {
    if (expandedId === pedidoId) {
      setExpandedId(null); // Fecha se já estiver aberto
      return;
    }

    if (!detalhesPedido[pedidoId]) {
      try {
        const response = await api.get<PedidoDetalhado>(`/pedidos/${pedidoId}`);
        setDetalhesPedido(prev => ({ ...prev, [pedidoId]: response.data }));
      } catch (err) {
        setError(`Erro ao carregar detalhes do pedido #${pedidoId}.`);
        return;
      }
    }
    setExpandedId(pedidoId); // Abre o card de detalhes
  };

  const handleConfirmarEntrega = async (pedidoId: number) => {
    if (window.confirm('Confirmar o recebimento deste pedido?')) {
      try {
        await api.post(`/pedidos/${pedidoId}/confirmar-entrega`);
        fetchPedidos(); // Recarrega a lista
        setExpandedId(null); // Fecha os detalhes
      } catch (err) {
        setError('Erro ao confirmar a entrega.');
      }
    }
  };

  if (loading) return <main className={styles.container}><p>Carregando pedidos...</p></main>;
  if (error) return <main className={styles.container}><p className={styles.error}>{error}</p></main>;

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Meus Pedidos</h1>
      
      {pedidos.length > 0 ? (
        <div className={styles.pedidosList}>
          {pedidos.map(pedido => (
            <div key={pedido.id} className={styles.pedidoCard}>
              <div className={styles.pedidoHeader} onClick={() => toggleDetalhes(pedido.id)}>
                <div>
                  {/* Adicionado optional chaining para segurança */}
                  <h2>{pedido.restaurante?.nome}</h2>
                  <p>Pedido #{pedido.id}</p>
                </div>
                {/* CORRIGIDO: Adicionada verificação para garantir que o status não é nulo */}
                <div className={`${styles.status} ${styles[pedido.status ? pedido.status.toLowerCase() : '']}`}>
                  {pedido.status ? pedido.status.replace('_', ' ') : 'Status Indefinido'}
                </div>
              </div>
              
              {expandedId === pedido.id && (
                <div className={styles.pedidoBody}>
                  {detalhesPedido[pedido.id] ? (
                    <>
                      <h4>Itens:</h4>
                      <ul>
                        {detalhesPedido[pedido.id].itens.map((item, index) => (
                          <li key={index}>{item.quantidade}x {item.produto.nome}</li>
                        ))}
                      </ul>
                      <h4>Endereço de Entrega:</h4>
                      <p>{`${detalhesPedido[pedido.id].endereco?.logradouro || 'N/A'}, ${detalhesPedido[pedido.id].endereco?.numero || ''}`}</p>
                    </>
                  ) : (
                    <p>Carregando detalhes...</p>
                  )}
                </div>
              )}

              <div className={styles.pedidoFooter}>
                <span>{new Date(pedido.dataCriacao).toLocaleDateString('pt-BR')}</span>
                <strong>Total: R$ {pedido.valorTotal.toFixed(2)}</strong>
                {pedido.status === 'SAIU_PARA_ENTREGA' && (
                  <button onClick={() => handleConfirmarEntrega(pedido.id)} className={styles.confirmarBtn}>
                    Confirmar Entrega
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>Você ainda não fez nenhum pedido.</p>
      )}
    </main>
  );
}
