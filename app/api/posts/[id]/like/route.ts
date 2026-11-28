import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { togglePostLike } from "@/lib/db";

export async function POST(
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
  const result = await togglePostLike(postId, user.id);
  return NextResponse.json(result);
}
