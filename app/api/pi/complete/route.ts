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
  let txid = "";
  try {
    const body = (await req.json()) as { paymentId?: string; txid?: string };
    paymentId = body.paymentId ?? "";
    txid = body.txid ?? "";
  } catch {
    return NextResponse.json({ ok: false, message: "invalid body" }, { status: 400 });
  }
  if (!paymentId || !txid) {
    return NextResponse.json({ ok: false, message: "paymentId and txid required" }, { status: 400 });
  }

  const res = await fetch(`${PI_API}/${encodeURIComponent(paymentId)}/complete`, {
    method: "POST",
    headers: { Authorization: `Key ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ txid }),
  });
  const data = await res.json().catch(() => ({}));
  return NextResponse.json({ ok: res.ok, status: res.status, data }, { status: res.ok ? 200 : 502 });
}
