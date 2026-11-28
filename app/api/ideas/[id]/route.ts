import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { toggleIdeaVote, updateIdeaStatus } from "@/lib/db";
import type { IdeaStatus } from "@/lib/types";

const ALLOWED_STATUS: IdeaStatus[] = ["Em Análise", "Aprovada", "Em Andamento"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { id } = await context.params;
  const ideaId = Number(id);
  if (!Number.isInteger(ideaId)) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }

  const body = (await request.json()) as {
    action?: "vote" | "status";
    status?: IdeaStatus;
  };

  if (body.action === "status") {
    if (user.papel === "externo") {
      return NextResponse.json(
        { error: "Apenas integrantes e coordenação podem alterar o status." },
        { status: 403 }
      );
    }
    if (!body.status || !ALLOWED_STATUS.includes(body.status)) {
      return NextResponse.json({ error: "Status inválido." }, { status: 400 });
    }
    const ok = await updateIdeaStatus(ideaId, body.status);
    return NextResponse.json({ ok, status: body.status });
  }

  const result = await toggleIdeaVote(ideaId, user.id);
  return NextResponse.json(result);
}
