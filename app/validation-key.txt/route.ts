export const dynamic = "force-dynamic";

/**
 * Pi domain ownership verification.
 *
 * Pi issues a separate validation key for each app record (Staging / Production),
 * and the same code base serves both hosts, so the key is picked by request host.
 * A per-project env var (VALIDATION_KEY) wins when it is set.
 */
const KEYS: Record<string, string> = {
  "world-travel-pi.vercel.app":
    "aeecf86a5293da0768c5062728e4d18df8f9274893564c0d05abb5cf3ba3288c5ab44938702595504fd4b1603a704130f2b9e18ca102e2677fcbfcf454a6dc17",
  "world-travel-pi-mainnet.vercel.app":
    "2ca8929995827336d0b9b26b0d8a0ae98ad03ef741aee538d53542e601e15eb2b0af61d08d441b490b135669d932f77c4ec66fa68adc3778784c220e4550713b",
};

export function GET(request: Request) {
  let host = "";
  try {
    host = new URL(request.url).host.toLowerCase();
  } catch {
    host = "";
  }
  const bare = host.replace(/^www\./, "");
  const key =
    process.env.VALIDATION_KEY?.trim() ||
    KEYS[bare] ||
    KEYS["world-travel-pi.vercel.app"];

  return new Response(key, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
