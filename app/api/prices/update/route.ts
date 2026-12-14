import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { updateAllPrices } from "@/lib/prices/update";

// Vercel Hobby erlaubt bis zu 60 Sekunden pro Aufruf.
export const maxDuration = 60;

/**
 * Preis-Update für alle Karten.
 * - Vercel Cron ruft diese Route täglich per GET auf und schickt dabei
 *   automatisch "Authorization: Bearer <CRON_SECRET>" mit.
 * - Manuell: curl -H "Authorization: Bearer <CRON_SECRET>" http://localhost:3000/api/prices/update
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET ist nicht gesetzt" }, { status: 500 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase ist nicht konfiguriert" }, { status: 500 });
  }

  try {
    const result = await updateAllPrices();
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
