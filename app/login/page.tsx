import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Entrar | CineFavoritos" };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;

  // Só aceita caminhos internos (evita redirecionar para outro site)
  const redirectTo =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/";

  if (await getSessionUser()) redirect(redirectTo);

  return (
    <main className="container narrow page-content">
      <section className="form-card">
        <h1>Entrar</h1>
        <LoginForm redirectTo={redirectTo} />
        <p className="form-hint">
          Ainda não tem conta? <Link href="/cadastro">Cadastre-se</Link>
        </p>
      </section>
    </main>
  );
}