import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isPostgresConfigured, updateUserProfile } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({
    user,
    database: isPostgresConfigured() ? "postgresql" : "local-json",
  });
}

export async function PATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = (await request.json()) as {
    nome?: string;
    instituicao?: string;
    biografia?: string;
  };
  const nome = (body.nome ?? user.nome).trim();
  if (nome.length < 3) {
    return NextResponse.json(
      { error: "O nome deve ter pelo menos 3 caracteres." },
      { status: 400 }
    );
  }

  const updated = await updateUserProfile(user.id, {
    nome,
    instituicao: (body.instituicao ?? user.instituicao).trim(),
    biografia: (body.biografia ?? user.biografia).trim(),
  });
  return NextResponse.json({ user: updated });
}
