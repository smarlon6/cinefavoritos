import { z } from "zod";

export const registerSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(2, "Informe seu nome (mínimo 2 caracteres).")
      .max(60, "O nome deve ter no máximo 60 caracteres."),
    email: z.string().trim().toLowerCase().email("Informe um e-mail válido."),
    senha: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres.")
      .regex(/[A-Za-z]/, "A senha deve conter ao menos uma letra.")
      .regex(/\d/, "A senha deve conter ao menos um número."),
    confirmarSenha: z.string(),
  })
  .refine((data) => data.senha === data.confirmarSenha, {
    message: "As senhas não conferem.",
    path: ["confirmarSenha"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido."),
  senha: z.string().min(1, "Informe a senha."),
});

// Converte os erros do zod em { campo: "mensagem" } (primeiro erro de cada campo)
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export const reviewSchema = z.object({
  movieId: z.coerce.number().int().positive(),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Selecione uma nota.")
    .max(5, "A nota deve ser de 1 a 5."),
  comment: z
    .string()
    .trim()
    .min(10, "O comentário deve ter pelo menos 10 caracteres.")
    .max(500, "O comentário deve ter no máximo 500 caracteres."),
});