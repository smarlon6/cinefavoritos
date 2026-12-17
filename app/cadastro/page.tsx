import Link from "next/link";
import { redirect } from "next/navigation";
import RegisterForm from "@/components/RegisterForm";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Cadastro | CineFavoritos" };

export default async function CadastroPage() {
  // Quem já está logado não precisa se cadastrar
  if (await getSessionUser()) redirect("/");

  return (
    <main className="container narrow page-content">
      <section className="form-card">
        <h1>Criar conta</h1>
        <RegisterForm />
        <p className="form-hint">
          Já tem conta? <Link href="/login">Entrar</Link>
        </p>
      </section>
    </main>
  );
}