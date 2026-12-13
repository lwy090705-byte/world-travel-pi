/**
 * Pi Network SDK bridge (scaffold).
 *
 * In the Pi Browser, Pi.authenticate + Pi.createPayment are available. In a
 * regular browser window.Pi is undefined, so the UI shows a preview notice
 * instead of a payment. Server-side approval/completion routes live under
 * app/api/pi/* and read PI_API_KEY from the environment.
 */

export interface PiUser {
  uid: string;
  username: string;
}

interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: unknown) => void;
}

interface PiSDK {
  init?: (opts: { version: string; sandbox?: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound: (payment: unknown) => void
  ) => Promise<{ user: PiUser; accessToken: string }>;
  createPayment: (
    data: { amount: number; memo: string; metadata: Record<string, unknown> },
    callbacks: PiPaymentCallbacks
  ) => void;
}

declare global {
  interface Window {
    Pi?: PiSDK;
  }
}

export function inPiBrowser(): boolean {
  return typeof window !== "undefined" && !!window.Pi;
}

export function initPi(): void {
  if (typeof window === "undefined" || !window.Pi?.init) return;
  try {
    window.Pi.init({ version: "2.0", sandbox: false });
  } catch {
    /* the SDK ignores repeated init calls */
  }
}

export type PiAuthResult =
  | { ok: true; user: PiUser }
  | { ok: false; reason: "no_pi" | "cancel" | "error"; message?: string };

/**
 * Pi.authenticate 로 사용자 이름을 받아 온다. Pi Browser 밖에서는 no_pi 를 돌려주고
 * 화면은 닉네임 미리보기로 대신한다.
 */
export async function authenticatePi(): Promise<PiAuthResult> {
  if (!inPiBrowser() || !window.Pi) return { ok: false, reason: "no_pi" };
  initPi();
  try {
    const res = await window.Pi.authenticate(["username", "payments"], () => undefined);
    const user = res?.user;
    if (!user?.uid) return { ok: false, reason: "error" };
    return { ok: true, user: { uid: user.uid, username: user.username ?? "" } };
  } catch (e) {
    const message = (e as Error)?.message;
    const cancelled = /cancel|denied|closed/i.test(message ?? "");
    return { ok: false, reason: cancelled ? "cancel" : "error", message };
  }
}

export type PiResult =
  | { ok: true; paymentId: string; txid: string }
  | { ok: false; reason: "no_pi" | "cancel" | "error"; message?: string };

export async function unlockWithPi(destId: string, memo: string): Promise<PiResult> {
  if (!inPiBrowser() || !window.Pi) return { ok: false, reason: "no_pi" };
  initPi();

  try {
    await window.Pi.authenticate(["payments"], () => undefined);
  } catch (e) {
    return { ok: false, reason: "error", message: (e as Error)?.message };
  }

  return new Promise<PiResult>((resolve) => {
    let settled = false;
    const done = (r: PiResult) => {
      if (settled) return;
      settled = true;
      resolve(r);
    };

    window.Pi!.createPayment(
      {
        amount: 1.5,
        memo,
        metadata: { destId, product: "world-travel-premium" },
      },
      {
        onReadyForServerApproval: async (paymentId) => {
          try {
            await fetch("/api/pi/approve", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ paymentId }),
            });
          } catch {
            /* surfaced through onError from the SDK when approval fails */
          }
        },
        onReadyForServerCompletion: async (paymentId, txid) => {
          try {
            await fetch("/api/pi/complete", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ paymentId, txid }),
            });
          } catch {
            /* completion retry is handled by the Pi platform */
          }
          done({ ok: true, paymentId, txid });
        },
        onCancel: () => done({ ok: false, reason: "cancel" }),
        onError: (error) => done({ ok: false, reason: "error", message: error?.message }),
      }
    );
  });
}
