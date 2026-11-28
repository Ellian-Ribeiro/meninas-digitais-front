import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { deletePost } from "@/lib/db";

export async function DELETE(
  _request: NextRequest,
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
  const removed = await deletePost(postId, user);
  if (!removed) {
    return NextResponse.json(
      { error: "Publicação não encontrada ou sem permissão." },
      { status: 403 }
    );
  }
  return NextResponse.json({ ok: true });
}
