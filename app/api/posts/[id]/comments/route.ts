import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { addComment } from "@/lib/db";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { id } = await context.params;
  const postId = Number(id);
  if (!Number.isInteger(postId)) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }
  const body = (await request.json()) as { conteudo?: string };
  const conteudo = (body.conteudo ?? "").trim();
  if (conteudo.length < 2) {
    return NextResponse.json(
      { error: "Escreva um comentário válido." },
      { status: 400 }
    );
  }
  const comment = await addComment(postId, user.id, conteudo);
  return NextResponse.json({ comment }, { status: 201 });
}
