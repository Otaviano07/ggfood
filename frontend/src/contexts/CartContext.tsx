"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Produto {
  id: number;
  nome: string;
  preco: number;
  descricao: string;
  restaurante: { id: number; nome: string };
}

export interface CartItem extends Produto {
  quantidade: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (produto: Produto) => void;
  removeFromCart: (produtoId: number) => void;
  updateQuantity: (produtoId: number, quantidade: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Carregar do localStorage apenas no lado do cliente
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedCart = localStorage.getItem('ggfood_cart');
      if (storedCart) {
        try {
          const parsedCart = JSON.parse(storedCart);
          setItems(parsedCart);
          console.log("CartContext: Carrinho carregado do localStorage", parsedCart);
        } catch (e) {
          console.error("Erro ao ler carrinho", e);
        }
      }
    }
  }, []);

  // Salvar no localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ggfood_cart', JSON.stringify(items));
      console.log("CartContext: Carrinho salvo no localStorage", items);
    }
  }, [items]);

  const addToCart = (produto: Produto) => {
    setItems(prevItems => {
      if (prevItems.length > 0 && prevItems[0].restaurante.id !== produto.restaurante.id) {
        if (!window.confirm('Seu carrinho contém itens de outro restaurante. Deseja limpar o carrinho e adicionar este item?')) {
          return prevItems;
        }
        return [{ ...produto, quantidade: 1 }];
      }

      const existingItem = prevItems.find(item => item.id === produto.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === produto.id ? { ...item, quantidade: item.quantidade + 1 } : item
        );
      }
      return [...prevItems, { ...produto, quantidade: 1 }];
    });
    
    showNotification(`"${produto.nome}" adicionado ao carrinho!`);
  };

  const removeFromCart = (produtoId: number) => {
    setItems(prevItems => prevItems.filter(item => item.id !== produtoId));
  };

  const updateQuantity = (produtoId: number, quantidade: number) => {
    if (quantidade <= 0) {
      removeFromCart(produtoId);
      return;
    }
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === produtoId ? { ...item, quantidade } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const total = items.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
  const itemCount = items.reduce((acc, item) => acc + item.quantidade, 0);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, itemCount }}>
      {children}
      {notification && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          backgroundColor: '#2e7d32',
          color: 'white',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 9999,
        }}>
          {notification}
        </div>
      )}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
