const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
};

export type MovieDetail = Movie & {
  runtime: number | null;
  tagline: string;
  genres: { id: number; name: string }[];
  credits?: {
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
  };
};

type FetchOptions = {
  params?: Record<string, string>;
  revalidate?: number | false;
};

async function tmdbFetch(path: string, options: FetchOptions = {}) {
  const { params = {}, revalidate = false } = options;

  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("language", "pt-BR");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  return fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
      Accept: "application/json",
    },
    ...(revalidate === false
      ? { cache: "no-store" as const }
      : { next: { revalidate } }),
  });
}

export function imageUrl(
  path: string | null,
  size: "w185" | "w342" | "w500" | "w780" = "w342"
) {
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}

// Filmes populares (usado na Home com ISR e no generateStaticParams)
export async function getPopularMovies(): Promise<Movie[]> {
  const response = await tmdbFetch("/movie/popular", { revalidate: 3600 });
  if (!response.ok) throw new Error("Falha ao carregar filmes populares");
  const data = await response.json();
  return data.results as Movie[];
}

// Detalhe do filme (usado na rota dinâmica /filmes/[id])
export async function getMovie(id: string): Promise<MovieDetail | null> {
  // Evita montar URL com valores inesperados
  if (!/^\d+$/.test(id)) return null;

  const response = await tmdbFetch(`/movie/${id}`, {
    params: { append_to_response: "credits" },
    revalidate: 86400,
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Falha ao carregar o filme");
  return (await response.json()) as MovieDetail;
}

// Busca (usada em /busca com SSR, sem cache)
export async function searchMovies(query: string): Promise<Movie[]> {
  const response = await tmdbFetch("/search/movie", {
    params: { query, include_adult: "false" },
  });
  if (!response.ok) throw new Error("Falha ao buscar filmes");
  const data = await response.json();
  return data.results as Movie[];
}