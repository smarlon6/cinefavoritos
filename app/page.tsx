import MovieGrid from "@/components/MovieGrid";
import { getPopularMovies, type Movie } from "@/lib/tmdb";

// ISR: a página é gerada estática e regenerada no máximo a cada 1 hora
export const revalidate = 3600;

export default async function Home() {
  let movies: Movie[] = [];
  let error: string | null = null;

  try {
    movies = await getPopularMovies();
  } catch {
    error = "Não foi possível carregar os filmes agora. Tente novamente.";
  }

  return (
    <main className="container page-content">
      <section className="hero">
        <p className="eyebrow">Em alta agora</p>
        <h1>Filmes populares</h1>
        <p className="muted">
          Descubra, avalie e salve seus filmes favoritos.
        </p>
      </section>

      {error ? (
        <p className="notice error" role="alert">
          {error}
        </p>
      ) : (
        <MovieGrid movies={movies} />
      )}
    </main>
  );
}
