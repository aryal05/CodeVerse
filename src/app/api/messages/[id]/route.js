import { NextResponse } from "next/server";
import {
  compact,
  verifyAuth,
  getDb,
  handleApiError,
  mapMessage,
  notFound,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  if (verifyAuth(request).error) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const { id } = await context.params;
    const db = getDb();

    const { data, error } = await db
      .from("messages")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return notFound("Message");

    return NextResponse.json(mapMessage(data));
  } catch (error) {
    return handleApiError(error, "Failed to fetch message");
  }
}

export async function PATCH(request, context) {
  if (verifyAuth(request).error) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const { id } = await context.params;
    const db = getDb();
    const body = await request.json();

    if ([body.read, body.archived].some(value => value !== undefined && typeof value !== "boolean")) return NextResponse.json({ error: "Invalid message status." }, { status: 400 });
    const payload = compact({
      read: body.read,
      archived: body.archived,
    });

    const { data, error } = await db
      .from("messages")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!data) return notFound("Message");

    return NextResponse.json(mapMessage(data));
  } catch (error) {
    return handleApiError(error, "Failed to update message");
  }
}

export async function DELETE(request, context) {
  if (verifyAuth(request).error) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const { id } = await context.params;
    const db = getDb();

    const { error } = await db.from("messages").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete message");
  }
}
