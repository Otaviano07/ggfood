"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../../contexts/CartContext';
import api from '../../services/api';
import styles from './Checkout.module.scss';
import Link from 'next/link';

interface Endereco {
  id: number;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
}

interface FormaPagamento {
  id: number;
  descricao: string;
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();

  const [enderecos, setEnderecos] = useState<Endereco[]>([]);
  const [formasPagamento, setFormasPagamento] = useState<FormaPagamento[]>([]);
  const [selectedEnderecoId, setSelectedEnderecoId] = useState<string>('');
  const [selectedFormaPagamentoId, setSelectedFormaPagamentoId] = useState<string>('');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enderecosRes, formasPagamentoRes] = await Promise.all([
          api.get<Endereco[]>('/enderecos'),
          api.get<FormaPagamento[]>('/formas-pagamento'),
        ]);
        setEnderecos(enderecosRes.data);
        setFormasPagamento(formasPagamentoRes.data);
      } catch (err) {
        setError('Erro ao carregar dados para o checkout.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFinalizarPedido = async () => {
    if (!selectedEnderecoId || !selectedFormaPagamentoId) {
      setError('Por favor, selecione um endereço e uma forma de pagamento.');
      return;
    }
    setError(null);
    setProcessing(true);

    // O setTimeout era apenas para simulação, vamos fazer a chamada direta.
    try {
      // CORRIGIDO: O payload agora corresponde ao PedidoCreateDTO do backend.
      const pedidoDTO = {
        restauranteId: items[0].restaurante.id,
        enderecoId: parseInt(selectedEnderecoId),
        formaPagamentoId: parseInt(selectedFormaPagamentoId),
        itens: items.map(item => ({
          produtoId: item.id,
          quantidade: item.quantidade,
          observacao: '', // Adicionar campo de observação se houver no futuro
        })),
      };

      await api.post('/pedidos', pedidoDTO);
      
      clearCart();
      alert('Pedido realizado com sucesso!');
      router.push('/meus-pedidos');

    } catch (err) {
      setError('Ocorreu um erro ao finalizar o pedido.');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <main className={styles.container}><p>Carregando checkout...</p></main>;
  
  if (items.length === 0) {
    return (
      <main className={styles.container}>
        <h1 className={styles.title}>Checkout</h1>
        <p>Seu carrinho está vazio. Adicione itens antes de finalizar o pedido.</p>
        <Link href="/" className={styles.finalizarBtn} style={{marginTop: '2rem', textAlign: 'center', display: 'block'}}>
          Ver Restaurantes
        </Link>
      </main>
    )
  }

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Finalizar Pedido</h1>
      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.section}>
        <h2>Selecione o Endereço de Entrega</h2>
        {enderecos.length > 0 ? (
          enderecos.map(end => (
            <div key={end.id} className={styles.option}>
              <input 
                type="radio" 
                id={`end-${end.id}`} 
                name="endereco" 
                value={end.id} 
                onChange={e => setSelectedEnderecoId(e.target.value)} 
              />
              <label htmlFor={`end-${end.id}`}>{`${end.logradouro}, ${end.numero} - ${end.bairro}, ${end.cidade}`}</label>
            </div>
          ))
        ) : (
          <div className={styles.noAddress}>
            <p>Você não possui endereços cadastrados.</p>
            <Link href="/meus-enderecos" className={styles.cadastrarBtn}>
              Cadastrar Endereço
            </Link>
          </div>
        )}
      </div>

      <div className={styles.section}>
        <h2>Selecione a Forma de Pagamento</h2>
        {formasPagamento.length > 0 ? (
          formasPagamento.map(fp => (
            <div key={fp.id} className={styles.option}>
              <input 
                type="radio" 
                id={`fp-${fp.id}`} 
                name="formaPagamento" 
                value={fp.id} 
                onChange={e => setSelectedFormaPagamentoId(e.target.value)} 
              />
              <label htmlFor={`fp-${fp.id}`}>{fp.descricao}</label>
            </div>
          ))
        ) : (
          <p>Nenhuma forma de pagamento disponível.</p>
        )}
      </div>

      <div className={styles.summary}>
        <h3>Total a Pagar: R$ {total.toFixed(2)}</h3>
      </div>

      <button onClick={handleFinalizarPedido} disabled={processing || items.length === 0} className={styles.finalizarBtn}>
        {processing ? 'Processando...' : 'Finalizar Pedido'}
      </button>
    </main>
  );
}
