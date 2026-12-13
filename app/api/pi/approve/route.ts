import { NextResponse } from "next/server";

const PI_API = "https://api.minepi.com/v2/payments";

export async function POST(req: Request) {
  const key = process.env.PI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { ok: false, code: "PI_API_KEY_MISSING", message: "PI_API_KEY is not configured" },
      { status: 501 }
    );
  }
  let paymentId = "";
  try {
    const body = (await req.json()) as { paymentId?: string };
    paymentId = body.paymentId ?? "";
  } catch {
    return NextResponse.json({ ok: false, message: "invalid body" }, { status: 400 });
  }
  if (!paymentId) return NextResponse.json({ ok: false, message: "paymentId required" }, { status: 400 });

  const res = await fetch(`${PI_API}/${encodeURIComponent(paymentId)}/approve`, {
    method: "POST",
    headers: { Authorization: `Key ${key}`, "content-type": "application/json" },
  });
  const data = await res.json().catch(() => ({}));
  return NextResponse.json({ ok: res.ok, status: res.status, data }, { status: res.ok ? 200 : 502 });
}
