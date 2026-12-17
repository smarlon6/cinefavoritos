import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { fieldErrors, registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  // Validação no back-end
  if (!parsed.success) {
    return NextResponse.json(
      { errors: fieldErrors(parsed.error) },
      { status: 400 }
    );
  }

  const { nome, email, senha } = parsed.data;

  try {
    const user = await adminAuth.createUser({
      email,
      password: senha,
      displayName: nome,
    });

    await adminDb.collection("users").doc(user.uid).set({
      nome,
      email,
      criadoEm: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string }).code;

    if (code === "auth/email-already-exists") {
      return NextResponse.json(
        { errors: { email: "Este e-mail já está cadastrado." } },
        { status: 409 }
      );
    }

    console.error("Erro ao registrar usuário:", error);
    return NextResponse.json(
      { errors: { form: "Não foi possível criar a conta. Tente novamente." } },
      { status: 500 }
    );
  }
}