/**
 * Pi Network SDK bridge.
 *
 * Pi Browser does not inject window.Pi by itself: the page must load
 * https://sdk.minepi.com/pi-sdk.js (app/layout.tsx) and call Pi.init() once.
 * Server-side approval/completion routes live under app/api/pi/* and read
 * PI_API_KEY from the environment.
 */

import { useEffect, useState } from "react";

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

/**
 * Pi Browser 안인지 판별한다.
 * SDK 스크립트(pi-sdk.js)는 일반 브라우저에서도 window.Pi 를 만들기 때문에,
 * SDK 존재만으로는 Pi Browser 와 구분할 수 없다 — Pi Browser 의 UA 로 판별한다.
 * (Pi Browser UA 에는 "PiBrowser" 가 들어 간다)
 */
export function inPiBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator?.userAgent ?? "";
  return /PiBrowser|Pi\sBrowser/i.test(ua);
}

/** SDK 객체가 실제로 준비됐는지 (일반 브라우저에서도 로드되면 true) */
export function hasPiSdk(): boolean {
  return typeof window !== "undefined" && !!window.Pi;
}

export function piSandbox(): boolean {
  return process.env.NEXT_PUBLIC_PI_SANDBOX === "true";
}

export function initPi(): void {
  if (typeof window === "undefined" || !window.Pi?.init) return;
  try {
    window.Pi.init({ version: "2.0", sandbox: piSandbox() });
  } catch {
    /* the SDK ignores repeated init calls */
  }
}

/** 앱 로드 직후 SDK 스크립트가 붙을 때까지 잠깐 기다렸다가 Pi.init 을 부른다 */
export function initPiWhenReady(timeoutMs = 5000): void {
  if (typeof window === "undefined") return;
  if (window.Pi?.init) {
    initPi();
    return;
  }
  const started = Date.now();
  const timer = window.setInterval(() => {
    if (window.Pi?.init || Date.now() - started > timeoutMs) {
      window.clearInterval(timer);
      initPi();
    }
  }, 150);
}

/** SDK 스크립트가 늦게 붙어도 로그인 버튼 상태가 따라가도록 하는 훅 */
export function usePiReady(pollMs = 5000): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    /* Pi Browser 가 아니면 항상 false — 체험용 안내를 보여 준다 */
    if (!inPiBrowser()) {
      setReady(false);
      return;
    }
    if (window.Pi?.init) {
      initPi();
      setReady(true);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      if (window.Pi) {
        initPi();
        setReady(true);
        window.clearInterval(timer);
      } else if (Date.now() - started > pollMs) {
        window.clearInterval(timer);
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [pollMs]);
  return ready;
}

export type PiAuthResult =
  | { ok: true; user: PiUser }
  | { ok: false; reason: "no_pi" | "cancel" | "error"; message?: string };

/**
 * Pi.authenticate 로 사용자 이름을 받아 온다. Pi Browser 밖에서는 no_pi 를 돌려주고
 * 화면은 체험용 닉네임으로 대신한다.
 */
export async function authenticatePi(): Promise<PiAuthResult> {
  if (!window.Pi) return { ok: false, reason: "no_pi" };
  initPi();
  try {
    const res = await window.Pi.authenticate(["username", "payments"], resolveIncompletePayment);
    const user = res?.user;
    if (!user?.uid) return { ok: false, reason: "error" };
    return { ok: true, user: { uid: user.uid, username: user.username ?? "" } };
  } catch (e) {
    const message = (e as Error)?.message;
    const cancelled = /cancel|denied|closed/i.test(message ?? "");
    return { ok: false, reason: cancelled ? "cancel" : "error", message };
  }
}

/** 결제 도중 닫힌(incomplete) 결제 — txid가 있으면 서버에 완료를 알린다 */
async function resolveIncompletePayment(payment: unknown): Promise<void> {
  const p = payment as { identifier?: string; transaction?: { txid?: string } } | null;
  const paymentId = p?.identifier ?? "";
  const txid = p?.transaction?.txid ?? "";
  if (!paymentId || !txid) return;
  try {
    await fetch("/api/pi/complete", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ paymentId, txid }),
    });
  } catch {
    /* 다음 결제 시 Pi 플랫폼이 다시 알려 준다 */
  }
}

export type PiResult =
  | { ok: true; paymentId: string; txid: string }
  | { ok: false; reason: "no_pi" | "cancel" | "error"; message?: string };

/**
 * π 1.5 결제. 서버 승인(approve)·완료(complete)가 모두 200 일 때만 ok 를 돌려주므로
 * 화면은 이 결과로만 잠금을 열어야 한다 (가짜 해제 방지).
 */
export async function unlockWithPi(key: string, memo: string): Promise<PiResult> {
  if (!window.Pi) return { ok: false, reason: "no_pi" };
  initPi();

  try {
    await window.Pi.authenticate(["payments"], resolveIncompletePayment);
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
        metadata: { key, destId: key, product: "world-travel-premium" },
      },
      {
        onReadyForServerApproval: async (paymentId) => {
          try {
            const res = await fetch("/api/pi/approve", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ paymentId }),
            });
            const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
            if (!res.ok || data?.ok === false) {
              done({
                ok: false,
                reason: "error",
                message: data?.message ?? `approve failed (${res.status})`,
              });
            }
          } catch (e) {
            done({ ok: false, reason: "error", message: (e as Error)?.message });
          }
        },
        onReadyForServerCompletion: async (paymentId, txid) => {
          try {
            const res = await fetch("/api/pi/complete", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ paymentId, txid }),
            });
            const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
            if (!res.ok || data?.ok === false) {
              done({
                ok: false,
                reason: "error",
                message: data?.message ?? `complete failed (${res.status})`,
              });
              return;
            }
            done({ ok: true, paymentId, txid });
          } catch (e) {
            done({ ok: false, reason: "error", message: (e as Error)?.message });
          }
        },
        onCancel: () => done({ ok: false, reason: "cancel" }),
        onError: (error) => done({ ok: false, reason: "error", message: error?.message }),
      }
    );
  });
}
