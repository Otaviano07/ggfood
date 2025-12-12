"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext'; // Importar o useCart
import styles from './Header.module.scss';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCart(); // Pegar a contagem de itens do carrinho
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <Link href="/">GG Food</Link>
      </div>
      <nav className={styles.nav}>
        {isAuthenticated && user ? (
          <>
            <span>Olá, {user.name}</span>
            <Link href="/carrinho" className={styles.cartLink}>
              🛒
              {itemCount > 0 && <span className={styles.cartCount}>{itemCount}</span>}
            </Link>
            <Link href="/meus-pedidos">📋</Link>
            <div className={styles.menu} onClick={toggleMenu}>
              <span>☰</span>
              <div className={`${styles.dropdown} ${isMenuOpen ? styles.show : ''}`}>
                <Link href="/minhas-informacoes">Minhas Informações</Link>
                <Link href="/meus-enderecos">Meus Endereços</Link>
                <Link href="/meus-restaurantes">Meus Restaurantes</Link>
                <button onClick={logout} className={styles.logoutButton}>Sair</button>
              </div>
            </div>
          </>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Registrar</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
