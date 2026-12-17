"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createServerSession } from "@/lib/auth-client";
import { fieldErrors, loginSchema } from "@/lib/validation";
import FormField from "./FormField";

type Errors = Record<string, string>;

export default function LoginForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const values = {
      email: String(formData.get("email") ?? ""),
      senha: String(formData.get("senha") ?? ""),
    };

    // Validação no front-end
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    setErrors({});
    setPending(true);

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        parsed.data.email,
        parsed.data.senha
      );
      await createServerSession(credential.user);

      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      const code = (error as { code?: string }).code;

      if (code === "auth/too-many-requests") {
        setErrors({ form: "Muitas tentativas. Aguarde um pouco e tente de novo." });
      } else if (
        code === "auth/invalid-credential" ||
        code === "auth/user-not-found" ||
        code === "auth/wrong-password"
      ) {
        setErrors({ form: "E-mail ou senha incorretos." });
      } else {
        setErrors({ form: "Não foi possível entrar. Tente novamente." });
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField label="E-mail" name="email" type="email" autoComplete="email" error={errors.email} />
      <FormField label="Senha" name="senha" type="password" autoComplete="current-password" error={errors.senha} />

      {errors.form && (
        <p className="notice error" role="alert">
          {errors.form}
        </p>
      )}

      <button className="button primary full-width" type="submit" disabled={pending}>
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}