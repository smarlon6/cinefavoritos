import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FavoriteButton from "@/components/FavoriteButton";
import ReviewForm from "@/components/ReviewForm";
import { listReviews, type Review } from "@/lib/reviews";
import { getMovie, getPopularMovies, imageUrl } from "@/lib/tmdb";

type Props = { params: Promise<{ id: string }> };

export const revalidate = 86400;

// SSG: gera no build as páginas dos filmes populares.
// Os demais ids são gerados na primeira visita e depois ficam em cache.
export async function generateStaticParams() {
  try {
    const movies = await getPopularMovies();
    return movies.map((movie) => ({ id: String(movie.id) }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovie(id);
  return {
    title: movie ? `${movie.title} | CineFavoritos` : "Filme não encontrado",
    description: movie?.overview || undefined,
  };
}

function formatRuntime(minutes: number | null) {
  if (!minutes) return null;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}min`;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeZone: "America/Sao_Paulo",
  }).format(date);
}

export default async function MoviePage({ params }: Props) {
  const { id } = await params;
  const movie = await getMovie(id);

  if (!movie) notFound();

  let reviews: Review[] = [];
  try {
    reviews = await listReviews(String(movie.id));
  } catch {
    // sem avaliações se o Firestore estiver indisponível
  }

  const poster = imageUrl(movie.poster_path, "w500");
  const year = movie.release_date?.slice(0, 4);
  const runtime = formatRuntime(movie.runtime);
  const cast = movie.credits?.cast.slice(0, 8) ?? [];

  return (
    <main className="container page-content">
      <Link href="/" className="back-link">
        ← Voltar
      </Link>

      <section className="detail-layout">
        <div className="detail-poster">
          {poster ? (
            <Image
              src={poster}
              alt={`Pôster de ${movie.title}`}
              width={500}
              height={750}
              priority
            />
          ) : (
            <div className="no-poster">Sem pôster</div>
          )}
        </div>

        <div className="detail-info">
          <h1>
            {movie.title} {year && <span className="muted">({year})</span>}
          </h1>
          {movie.tagline && <p className="tagline">{movie.tagline}</p>}

          <p className="muted">
            ★ {movie.vote_average.toFixed(1)}
            {runtime && ` · ${runtime}`}
            {movie.genres.length > 0 &&
              ` · ${movie.genres.map((genre) => genre.name).join(", ")}`}
          </p>

          <div className="detail-actions">
            <FavoriteButton movieId={movie.id} />
          </div>

          <h2>Sinopse</h2>
          <p>{movie.overview || "Sinopse não disponível."}</p>

          {cast.length > 0 && (
            <>
              <h2>Elenco</h2>
              <ul className="cast-list">
                {cast.map((person) => (
                  <li key={person.id}>
                    <strong>{person.name}</strong>
                    <span className="muted"> — {person.character}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className="reviews">
        <h2>Avaliações</h2>
        <ReviewForm movieId={movie.id} />

        {reviews.length === 0 ? (
          <p className="muted">Ainda não há avaliações para este filme.</p>
        ) : (
          reviews.map((review) => (
            <article className="review-item" key={review.uid}>
              <strong>{review.autor}</strong>{" "}
              <span className="review-meta">
                · {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
                {review.criadoEm && ` · ${formatDate(review.criadoEm)}`}
              </span>
              <p>{review.comment}</p>
            </article>
          ))
        )}
      </section>
    </main>
  );
}