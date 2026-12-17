"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createServerSession } from "@/lib/auth-client";
import { fieldErrors, registerSchema } from "@/lib/validation";
import FormField from "./FormField";

type Errors = Record<string, string>;

export default function RegisterForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const values = {
      nome: String(formData.get("nome") ?? ""),
      email: String(formData.get("email") ?? ""),
      senha: String(formData.get("senha") ?? ""),
      confirmarSenha: String(formData.get("confirmarSenha") ?? ""),
    };

    // 1) Validação no front-end
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    setErrors({});
    setPending(true);

    try {
      // 2) O back-end valida de novo, cria o usuário e salva o perfil
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrors(data.errors ?? { form: "Não foi possível cadastrar." });
        return;
      }

      // 3) Login e criação da sessão
      const credential = await signInWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.senha
      );
      await createServerSession(credential.user);

      router.push("/");
      router.refresh();
    } catch {
      setErrors({ form: "Erro inesperado. Tente novamente." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField label="Nome" name="nome" autoComplete="name" error={errors.nome} />
      <FormField label="E-mail" name="email" type="email" autoComplete="email" error={errors.email} />
      <FormField label="Senha" name="senha" type="password" autoComplete="new-password" error={errors.senha} />
      <FormField label="Confirmar senha" name="confirmarSenha" type="password" autoComplete="new-password" error={errors.confirmarSenha} />

      {errors.form && (
        <p className="notice error" role="alert">
          {errors.form}
        </p>
      )}

      <button className="button primary full-width" type="submit" disabled={pending}>
        {pending ? "Criando conta..." : "Criar conta"}
      </button>
    </form>
  );
}