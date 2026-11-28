import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createEvent, listEvents } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const events = await listEvents(user.id);
  return NextResponse.json({ events });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  if (user.papel === "externo") {
    return NextResponse.json(
      { error: "Apenas integrantes e coordenação podem criar eventos." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as {
    titulo?: string;
    categoria?: string;
    descricao?: string;
    data_evento?: string;
    local?: string;
    vagas?: number;
  };

  if (!body.titulo?.trim() || !body.descricao?.trim() || !body.data_evento?.trim() || !body.local?.trim()) {
    return NextResponse.json(
      { error: "Preencha título, descrição, data e local do evento." },
      { status: 400 }
    );
  }

  const id = await createEvent({
    titulo: body.titulo,
    categoria: body.categoria || "Oficina",
    descricao: body.descricao,
    data_evento: body.data_evento,
    local: body.local,
    vagas: Number(body.vagas) || 30,
    criado_por: user.id,
  });

  const events = await listEvents(user.id);
  return NextResponse.json(
    { event: events.find((e) => e.id === id) ?? null },
    { status: 201 }
  );
}
