import MovieCard from "./MovieCard";
import type { Movie } from "@/lib/tmdb";

export default function MovieGrid({ movies }: { movies: Movie[] }) {
  if (movies.length === 0) {
    return <p className="notice">Nenhum filme encontrado.</p>;
  }

  return (
    <section className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </section>
  );
}