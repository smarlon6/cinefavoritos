import type { User } from "firebase/auth";

// Troca o login do Firebase por um cookie de sessão httpOnly no servidor
export async function createServerSession(user: User) {
  const idToken = await user.getIdToken(true);

  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });

  if (!response.ok) {
    throw new Error("Não foi possível iniciar a sessão.");
  }
}