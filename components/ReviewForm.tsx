"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitReview, type ReviewState } from "@/app/actions";
import { useAuth } from "./AuthContext";

const initialState: ReviewState = {
  errors: {},
  message: "",
  success: false,
  values: { rating: "", comment: "" },
};

export default function ReviewForm({ movieId }: { movieId: number }) {
  const { user, loading } = useAuth();
  const [state, formAction, pending] = useActionState(submitReview, initialState);

  if (loading) return null;

  if (!user) {
    return (
      <p className="notice">
        Para avaliar este filme,{" "}
        <Link href={`/login?next=/filmes/${movieId}`}>entre na sua conta</Link>.
      </p>
    );
  }

  return (
    <form action={formAction} className="review-form">
      <input type="hidden" name="movieId" value={movieId} />

      <div className="field">
        <label htmlFor="rating">Sua nota</label>
        <select id="rating" name="rating" defaultValue={state.values.rating}>
          <option value="" disabled>
            Selecione de 1 a 5 estrelas
          </option>
          <option value="5">5 — Excelente</option>
          <option value="4">4 — Muito bom</option>
          <option value="3">3 — Bom</option>
          <option value="2">2 — Regular</option>
          <option value="1">1 — Ruim</option>
        </select>
        {state.errors.rating && (
          <p className="field-error" role="alert">
            {state.errors.rating}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="comment">Comentário</label>
        <textarea
          id="comment"
          name="comment"
          rows={4}
          defaultValue={state.values.comment}
          placeholder="Conte o que achou do filme (mínimo 10 caracteres)."
        />
        {state.errors.comment && (
          <p className="field-error" role="alert">
            {state.errors.comment}
          </p>
        )}
      </div>

      {state.message && (
        <p
          className={`notice ${state.success ? "success" : "error"}`}
          role="status"
        >
          {state.message}
        </p>
      )}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Enviar avaliação"}
      </button>
    </form>
  );
}