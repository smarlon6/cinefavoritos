"use client";

import Link from "next/link";
import { useAuth } from "./AuthContext";

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="site-header">
      <div className="container header-content">
        <Link className="brand" href="/">
          🎬 CineFavoritos
        </Link>

        <nav className="header-nav" aria-label="Navegação principal">
          <Link href="/">Início</Link>
          <Link href="/busca">Buscar</Link>

          {loading ? null : user ? (
            <>
              <Link href="/favoritos">Favoritos</Link>
              <span className="user-email">{user.email}</span>
              <button className="button small secondary" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Entrar</Link>
              <Link className="button small primary" href="/cadastro">
                Cadastrar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}