import { NextResponse } from "next/server";
import { z } from "zod";
import { addFavorite, listFavorites, removeFavorite } from "@/lib/favorites";
import { getSessionUser } from "@/lib/session";
import { getMovie } from "@/lib/tmdb";

const bodySchema = z.object({
  movieId: z.coerce.number().int().positive(),
});

function unauthorized() {
  return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
}

// Lista os favoritos do usuário logado
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const favorites = await listFavorites(user.uid);
  return NextResponse.json({ favorites });
}

// Adiciona um favorito
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Filme inválido." }, { status: 400 });
  }

  const movie = await getMovie(String(parsed.data.movieId));
  if (!movie) {
    return NextResponse.json({ error: "Filme não encontrado." }, { status: 404 });
  }

  await addFavorite(user.uid, movie);
  return NextResponse.json({ ok: true }, { status: 201 });
}

// Remove um favorito
export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Filme inválido." }, { status: 400 });
  }

  await removeFavorite(user.uid, parsed.data.movieId);
  return NextResponse.json({ ok: true });
}