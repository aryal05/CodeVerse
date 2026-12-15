import { NextResponse } from "next/server";
import {
  getDb,
  handleApiError,
  mapMessage,
  verifyAuth,
} from "@/lib/api-helpers";
import { normalizeBrief, validateBrief } from "@/lib/contact-brief.mjs";
import { deliverContactEmail } from "@/lib/contact-email.mjs";

export const dynamic = "force-dynamic";

export async function GET(request) {
  if (verifyAuth(request).error) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);

    let query = db
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });

    const readParam = searchParams.get("read");
    if (readParam !== null) query = query.eq("read", readParam === "true");
    if (searchParams.get("limit"))
      query = query.limit(Number(searchParams.get("limit")));

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json((data || []).map(mapMessage));
  } catch (error) {
    return handleApiError(error, "Failed to fetch messages");
  }
}

export async function POST(request) {
  try {
    if (Number(request.headers.get('content-length')) > 24000) return NextResponse.json({ error: 'Your brief is too long.' }, { status: 413 });
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 24000) return NextResponse.json({ error: 'Your brief is too long.' }, { status: 413 });
    let body;
    try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Please send a valid project brief.' }, { status: 400 }); }
    const { data: brief, errors, valid } = validateBrief(body);
    const id = body?.submissionId;
    if (!valid || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id || '')) return NextResponse.json({ error: Object.values(errors)[0] || 'Please refresh the form and try again.' }, { status: 400 });
    const db = getDb();
    // A visitor can retry a lost response without creating duplicate enquiries.
    const { data: existing, error: lookupError } = await db.from('messages').select('*').eq('id', id).maybeSingle();
    if (lookupError) throw lookupError;
    let saved = existing;
    let created = false;
    if (!saved) {
      const { count, error: countError } = await db.from('messages').select('id', { count: 'exact', head: true }).eq('email', brief.email).gte('created_at', new Date(Date.now() - 600000).toISOString());
      if (countError) throw countError;
      if (count >= 5) return NextResponse.json({ error: 'We have your recent enquiries. Please wait a few minutes before sending another.' }, { status: 429, headers: { 'Retry-After': '600' } });
      const { data, error } = await db.from('messages').insert({ id, ...brief, read: false, archived: false }).select('*').single();
      if (error?.code === '23505') {
        const retry = await db.from('messages').select('*').eq('id', id).single();
        if (retry.error) throw retry.error;
        saved = retry.data;
      } else {
        if (error) throw error;
        saved = data; created = true;
      }
    }
    const previous = normalizeBrief(saved);
    if (Object.keys(brief).some(key => brief[key] !== previous[key])) return NextResponse.json({ error: 'This reference has already been used. Edit the brief and try again.' }, { status: 409 });
    // Resend retains idempotency keys for 24 hours. Do not resend older retries.
    const age = Date.now() - new Date(saved.created_at).getTime();
    const delivery = age < 23 * 60 * 60 * 1000 ? await deliverContactEmail(brief, id) : { status: 'saved' };
    return NextResponse.json({ id, emailStatus: delivery.status }, { status: created ? 201 : 200 });
  } catch (error) {
    return handleApiError(error, "Failed to save message");
  }
}
