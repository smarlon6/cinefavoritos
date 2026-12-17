import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebase-admin";
import type { Movie } from "./tmdb";

type FavoriteInput = Pick<
  Movie,
  "id" | "title" | "poster_path" | "release_date" | "vote_average"
>;

const favoritesRef = (uid: string) =>
  adminDb.collection("users").doc(uid).collection("favorites");

export async function listFavorites(uid: string): Promise<Movie[]> {
  const snapshot = await favoritesRef(uid)
    .orderBy("adicionadoEm", "desc")
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: Number(doc.id),
      title: data.title,
      overview: "",
      poster_path: data.poster_path ?? null,
      backdrop_path: null,
      release_date: data.release_date ?? "",
      vote_average: data.vote_average ?? 0,
    };
  });
}

export async function addFavorite(uid: string, movie: FavoriteInput) {
  await favoritesRef(uid)
    .doc(String(movie.id))
    .set({
      title: movie.title,
      poster_path: movie.poster_path ?? null,
      release_date: movie.release_date ?? "",
      vote_average: movie.vote_average ?? 0,
      adicionadoEm: FieldValue.serverTimestamp(),
    });
}

export async function removeFavorite(uid: string, movieId: number) {
  await favoritesRef(uid).doc(String(movieId)).delete();
}