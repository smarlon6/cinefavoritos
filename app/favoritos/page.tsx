import Link from "next/link";
import { redirect } from "next/navigation";
import MovieGrid from "@/components/MovieGrid";
import { listFavorites } from "@/lib/favorites";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Meus favoritos | CineFavoritos" };

export default async function FavoritosPage() {
  // Segunda camada de proteção: valida o cookie de verdade
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/favoritos");

  const favorites = await listFavorites(user.uid);

  return (
    <main className="container page-content">
      <h1>Meus favoritos</h1>
      <p className="muted">{favorites.length} filme(s)</p>

      {favorites.length === 0 ? (
        <p className="notice">
          Você ainda não favoritou nenhum filme.{" "}
          <Link href="/">Explore os filmes populares</Link>.
        </p>
      ) : (
        <MovieGrid movies={favorites} />
      )}
    </main>
  );
}