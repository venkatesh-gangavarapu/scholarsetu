import { NextResponse } from "next/server";
import { getServerBackend } from "@/lib/amplify/client";

async function pingBackendHealth(backendUrl: string): Promise<boolean> {
  // Serverless PostgreSQL 17 on Amplify's $0 Basic plan scales to zero when idle
  // and can take ~5-8s to wake on the first request. Use a 15s timeout + 1 retry.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${backendUrl}/health`, {
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) return true;
    } catch {
      // Retry once if the serverless database was waking from scale-to-zero
    }
    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  return false;
}

export async function GET() {
  const backendUrl = process.env.AMPLIFY_BACKEND_URL;
  let backendStatus: "connected" | "unreachable" | "standalone" = "standalone";
  let schemeCountInDb: number | null = null;

  if (backendUrl) {
    const healthy = await pingBackendHealth(backendUrl);
    if (healthy) {
      backendStatus = "connected";
      const client = getServerBackend();
      if (client) {
        try {
          const { count } = await client
            .from("schemes")
            .select("slug", { count: "exact", head: true });
          if (typeof count === "number") {
            schemeCountInDb = count;
          }
        } catch {
          // Keep backendStatus="connected" even if count query transiently fails
        }
      }
    } else {
      backendStatus = "unreachable";
    }
  }

  return NextResponse.json(
    {
      ok: true,
      app: "ScholarSetu",
      backend: backendStatus,
      schemeCountInDb,
      region:
        process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "ap-south-1",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
