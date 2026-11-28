import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { findUserByEmailWithHash } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      senha?: string;
    };
    const email = (body.email ?? "").trim().toLowerCase();
    const senha = body.senha ?? "";

    if (!email || !senha) {
      return NextResponse.json(
        { error: "Informe seu e-mail e sua senha." },
        { status: 400 }
      );
    }

    const user = await findUserByEmailWithHash(email);
    if (!user || !verifyPassword(senha, user.senha_hash)) {
      return NextResponse.json(
        { error: "E-mail ou senha inválidos." },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.id);
    const response = NextResponse.json({
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        papel: user.papel,
        instituicao: user.instituicao,
        biografia: user.biografia,
        criado_em: user.criado_em,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Erro no login:", error);
    return NextResponse.json(
      { error: "Erro interno ao realizar login." },
      { status: 500 }
    );
  }
}
