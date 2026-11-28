import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createIdea, listIdeas } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const ideas = await listIdeas(user.id);
  return NextResponse.json({ ideas });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = (await request.json()) as {
    titulo?: string;
    descricao?: string;
    categoria?: string;
  };
  if (!body.titulo?.trim() || !body.descricao?.trim()) {
    return NextResponse.json(
      { error: "Informe o título e a descrição da ideia." },
      { status: 400 }
    );
  }

  const id = await createIdea({
    titulo: body.titulo,
    descricao: body.descricao,
    categoria: body.categoria || "Oficina",
    usuario_id: user.id,
  });

  const ideas = await listIdeas(user.id);
  return NextResponse.json(
    { idea: ideas.find((i) => i.id === id) ?? null },
    { status: 201 }
  );
}
