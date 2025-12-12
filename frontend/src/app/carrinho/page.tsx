"use client";

import Link from 'next/link';
import { useCart } from '../../contexts/CartContext';
import styles from './Carrinho.module.scss';

export default function CarrinhoPage() {
  const { items, updateQuantity, removeFromCart, total } = useCart();

  if (items.length === 0) {
    return (
      <main className={styles.container}>
        <div className={styles.emptyCart}>
          <h1 className={styles.title}>Seu carrinho está vazio</h1>
          <p>Adicione itens deliciosos de um restaurante para começar!</p>
          <Link href="/" className={styles.button}>
            Ver Restaurantes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Seu Carrinho</h1>
      
      <div className={styles.cartList}>
        {items.map(item => (
          <div key={item.id} className={styles.cartItem}>
            <div className={styles.itemInfo}>
              <h3>{item.nome}</h3>
              <p className={styles.restauranteNome}>Restaurante: {item.restaurante.nome}</p>
              <p className={styles.itemPrice}>R$ {item.preco.toFixed(2)}</p>
            </div>
            
            <div className={styles.controls}>
              <div className={styles.quantityControls}>
                <button onClick={() => updateQuantity(item.id, item.quantidade - 1)}>-</button>
                <span>{item.quantidade}</span>
                <button onClick={() => updateQuantity(item.id, item.quantidade + 1)}>+</button>
              </div>
              <button onClick={() => removeFromCart(item.id)} className={styles.removeBtn}>
                Remover
              </button>
            </div>
            
            <div className={styles.itemTotal}>
              R$ {(item.preco * item.quantidade).toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.summary}>
        <div className={styles.totalRow}>
          <span>Total:</span>
          <span className={styles.totalValue}>R$ {total.toFixed(2)}</span>
        </div>
        
        <div className={styles.actions}>
          <Link href="/" className={styles.continueBtn}>
            Continuar Comprando
          </Link>
          <Link href="/checkout" className={styles.checkoutBtn}>
            Ir para Pagamento
          </Link>
        </div>
      </div>
    </main>
  );
}
