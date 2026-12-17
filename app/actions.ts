"use server";

import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { getSessionUser } from "@/lib/session";
import { getMovie } from "@/lib/tmdb";
import { fieldErrors, reviewSchema } from "@/lib/validation";

export type ReviewState = {
  errors: Record<string, string>;
  message: string;
  success: boolean;
  values: { rating: string; comment: string };
};

export async function submitReview(
  _previousState: ReviewState,
  formData: FormData
): Promise<ReviewState> {
  const values = {
    rating: String(formData.get("rating") ?? ""),
    comment: String(formData.get("comment") ?? ""),
  };

  // Autenticação no back-end
  const user = await getSessionUser();
  if (!user) {
    return {
      errors: {},
      message: "Você precisa estar logado para avaliar.",
      success: false,
      values,
    };
  }

  // Validação no back-end
  const parsed = reviewSchema.safeParse({
    movieId: formData.get("movieId"),
    ...values,
  });
  if (!parsed.success) {
    return {
      errors: fieldErrors(parsed.error),
      message: "Revise os campos destacados.",
      success: false,
      values,
    };
  }

  const { movieId, rating, comment } = parsed.data;

  // Garante que o filme existe no TMDB antes de gravar
  const movie = await getMovie(String(movieId));
  if (!movie) {
    return {
      errors: {},
      message: "Filme não encontrado.",
      success: false,
      values,
    };
  }

  const autor =
    typeof user.name === "string" && user.name ? user.name : user.email ?? "Usuário";

  await adminDb
    .collection("movies")
    .doc(String(movieId))
    .collection("reviews")
    .doc(user.uid)
    .set({
      uid: user.uid,
      autor,
      rating,
      comment,
      criadoEm: FieldValue.serverTimestamp(),
    });

  // Atualiza a página estática do filme (ISR sob demanda)
  revalidatePath(`/filmes/${movieId}`);

  return {
    errors: {},
    message: "Avaliação salva!",
    success: true,
    values: { rating: "", comment: "" },
  };
}