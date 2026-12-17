"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

export default function FavoriteButton({ movieId }: { movieId: number }) {
  const { user, loading } = useAuth();
  const [favorite, setFavorite] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  // Descobre se o filme já é favorito do usuário logado
  useEffect(() => {
    if (!user) return;

    let active = true;
    fetch("/api/favoritos")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (active && data) {
          setFavorite(
            data.favorites.some((item: { id: number }) => item.id === movieId)
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user, movieId]);

  if (loading) return null;

  if (!user) {
    return (
      <Link className="button secondary" href={`/login?next=/filmes/${movieId}`}>
        ☆ Entre para favoritar
      </Link>
    );
  }

  async function toggle() {
    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/favoritos", {
        method: favorite ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId }),
      });
      if (!response.ok) throw new Error();
      setFavorite(!favorite);
    } catch {
      setError("Não foi possível atualizar seus favoritos.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        className={`button ${favorite ? "secondary" : "primary"}`}
        onClick={toggle}
        disabled={pending}
      >
        {favorite ? "★ Remover dos favoritos" : "☆ Adicionar aos favoritos"}
      </button>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}