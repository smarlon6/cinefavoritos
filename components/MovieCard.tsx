import Image from "next/image";
import Link from "next/link";
import { imageUrl, type Movie } from "@/lib/tmdb";

export default function MovieCard({ movie }: { movie: Movie }) {
  const poster = imageUrl(movie.poster_path, "w342");
  const year = movie.release_date?.slice(0, 4);

  return (
    <article className="movie-card">
      <Link href={`/filmes/${movie.id}`}>
        <div className="movie-poster">
          {poster ? (
            <Image
              src={poster}
              alt={`Pôster de ${movie.title}`}
              width={342}
              height={513}
            />
          ) : (
            <div className="no-poster">Sem pôster</div>
          )}
        </div>
        <div className="movie-info">
          <h3>{movie.title}</h3>
          <p className="muted">
            {year || "—"} · ★ {movie.vote_average.toFixed(1)}
          </p>
        </div>
      </Link>
    </article>
  );
}