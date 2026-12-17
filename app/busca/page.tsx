import MovieGrid from "@/components/MovieGrid";
import { searchMovies, type Movie } from "@/lib/tmdb";

export const metadata = { title: "Buscar filmes | CineFavoritos" };

// SSR: renderizada a cada requisição (depende do termo digitado)
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function BuscaPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";

  let movies: Movie[] = [];
  let error: string | null = null;

  if (query) {
    try {
      movies = await searchMovies(query);
    } catch {
      error = "Não foi possível buscar agora. Tente novamente.";
    }
  }

  return (
    <main className="container page-content">
      <h1>Buscar filmes</h1>

      <form action="/busca" method="GET" className="search-form">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Ex.: Inception"
          aria-label="Nome do filme"
        />
        <button className="button primary" type="submit">
          Buscar
        </button>
      </form>

      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}

      {query && !error && (
        <>
          <p className="muted">
            {movies.length} resultado(s) para &quot;{query}&quot;
          </p>
          <MovieGrid movies={movies} />
        </>
      )}
    </main>
  );
}