import "server-only";
import { cookies } from "next/headers";
import { adminAuth } from "./firebase-admin";

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 5; // 5 dias, em segundos

// Retorna o usuário da sessão ou null se não estiver logado
export async function getSessionUser() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionCookie) return null;

  try {
    // true = também confere se a sessão não foi revogada
    return await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return null;
  }
}