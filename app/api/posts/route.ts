import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createPost, listPosts } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const posts = await listPosts(user.id);
  return NextResponse.json({ posts });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = (await request.json()) as {
    categoria?: string;
    conteudo?: string;
  };
  const conteudo = (body.conteudo ?? "").trim();
  if (conteudo.length < 3) {
    return NextResponse.json(
      { error: "Escreva uma mensagem com pelo menos 3 caracteres." },
      { status: 400 }
    );
  }

  const id = await createPost(
    user.id,
    body.categoria || "Comunidade",
    conteudo
  );
  const posts = await listPosts(user.id);
  const created = posts.find((p) => p.id === id) ?? null;
  return NextResponse.json({ post: created }, { status: 201 });
}
