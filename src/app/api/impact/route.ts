import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerBackend } from "@/lib/amplify/client";

const ImpactEventSchema = z.object({
  eventType: z.enum([
    "intake_completed",
    "matches_viewed",
    "preflight_passed",
    "checklist_completed",
    "parent_guide_generated",
    "nsp_link_clicked",
  ]),
  language: z.enum(["en", "hi", "mr", "ta", "te", "bn"]).default("en"),
  schemeSlug: z.string().max(80).nullable().optional(),
  sessionHash: z.string().min(6).max(64),
});

export interface ImpactSummaryPayload {
  source: "amplify-postgres" | "local-fallback";
  totals: {
    intake_completed: number;
    matches_viewed: number;
    preflight_passed: number;
    checklist_completed: number;
    parent_guide_generated: number;
    nsp_link_clicked: number;
  };
  uniqueSessions: number;
  byLanguage: Record<string, number>;
}

const EMPTY_TOTALS: ImpactSummaryPayload["totals"] = {
  intake_completed: 0,
  matches_viewed: 0,
  preflight_passed: 0,
  checklist_completed: 0,
  parent_guide_generated: 0,
  nsp_link_clicked: 0,
};

export async function GET() {
  const backend = getServerBackend();
  if (!backend) {
    return NextResponse.json<ImpactSummaryPayload>({
      source: "local-fallback",
      totals: EMPTY_TOTALS,
      uniqueSessions: 0,
      byLanguage: {},
    });
  }

  try {
    const { data, error } = await backend.rpc("get_impact_summary");
    if (error || !data) {
      return NextResponse.json<ImpactSummaryPayload>({
        source: "local-fallback",
        totals: EMPTY_TOTALS,
        uniqueSessions: 0,
        byLanguage: {},
      });
    }

    const row = Array.isArray(data) ? data[0] : data;
    return NextResponse.json<ImpactSummaryPayload>({
      source: "amplify-postgres",
      totals: {
        intake_completed: Number(row?.intake_completed ?? 0),
        matches_viewed: Number(row?.matches_viewed ?? 0),
        preflight_passed: Number(row?.preflight_passed ?? 0),
        checklist_completed: Number(row?.checklist_completed ?? 0),
        parent_guide_generated: Number(row?.parent_guide_generated ?? 0),
        nsp_link_clicked: Number(row?.nsp_link_clicked ?? 0),
      },
      uniqueSessions: Number(row?.unique_sessions ?? 0),
      byLanguage:
        row?.by_language && typeof row.by_language === "object"
          ? (row.by_language as Record<string, number>)
          : {},
    });
  } catch {
    return NextResponse.json<ImpactSummaryPayload>({
      source: "local-fallback",
      totals: EMPTY_TOTALS,
      uniqueSessions: 0,
      byLanguage: {},
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ImpactEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid impact event" },
        { status: 400 }
      );
    }

    const backend = getServerBackend();
    if (!backend) {
      return NextResponse.json({
        recorded: false,
        mode: "standalone",
      });
    }

    const { error } = await backend.from("impact_events").insert({
      event_type: parsed.data.eventType,
      language: parsed.data.language,
      scheme_slug: parsed.data.schemeSlug ?? null,
      session_hash: parsed.data.sessionHash,
    });

    if (error) {
      return NextResponse.json(
        { recorded: false, code: error.code },
        { status: 202 }
      );
    }

    return NextResponse.json({ recorded: true }, { status: 201 });
  } catch {
    return NextResponse.json({ recorded: false }, { status: 400 });
  }
}
