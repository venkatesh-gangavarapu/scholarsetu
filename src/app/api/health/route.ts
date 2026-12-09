import { NextResponse } from "next/server";
import { getServerBackend } from "@/lib/amplify/client";

export async function GET() {
  const backendUrl = process.env.AMPLIFY_BACKEND_URL;
  let backendStatus: "connected" | "unreachable" | "standalone" = "standalone";
  let schemeCountInDb: number | null = null;

  if (backendUrl) {
    try {
      const res = await fetch(`${backendUrl}/health`, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        backendStatus = "connected";
        const client = getServerBackend();
        if (client) {
          const { count } = await client
            .from("schemes")
            .select("slug", { count: "exact", head: true });
          if (typeof count === "number") {
            schemeCountInDb = count;
          }
        }
      } else {
        backendStatus = "unreachable";
      }
    } catch {
      backendStatus = "unreachable";
    }
  }

  return NextResponse.json(
    {
      ok: true,
      app: "ScholarSetu",
      backend: backendStatus,
      schemeCountInDb,
      region: process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "ap-south-1",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
