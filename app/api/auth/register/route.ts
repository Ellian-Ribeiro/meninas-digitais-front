import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { createUser, findUserByEmailWithHash } from "@/lib/db";
import type { UserRole } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      nome?: string;
      email?: string;
      senha?: string;
      papel?: string;
      instituicao?: string;
      biografia?: string;
    };

    const nome = (body.nome ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const senha = body.senha ?? "";
    const instituicao = (body.instituicao ?? "").trim();
    const biografia = (body.biografia ?? "").trim();
    const papel: UserRole =
      body.papel === "integrante" ? "integrante" : "externo";

    if (nome.length < 3) {
      return NextResponse.json(
        { error: "Informe um nome com pelo menos 3 caracteres." },
        { status: 400 }
      );
    }
    if (!email.includes("@")) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 }
      );
    }
    if (senha.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 }
      );
    }

    const existing = await findUserByEmailWithHash(email);
    if (existing) {
      return NextResponse.json(
        { error: "Já existe uma conta cadastrada com este e-mail." },
        { status: 409 }
      );
    }

    const user = await createUser({
      nome,
      email,
      senha_hash: hashPassword(senha),
      papel,
      instituicao:
        instituicao ||
        (papel === "integrante"
          ? "UTFPR - Campus Cornélio Procópio"
          : "Comunidade Externa"),
      biografia,
    });

    const token = createSessionToken(user.id);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("Erro no cadastro:", error);
    return NextResponse.json(
      { error: "Erro interno ao criar conta." },
      { status: 500 }
    );
  }
}
