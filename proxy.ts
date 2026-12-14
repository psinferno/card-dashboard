import { NextResponse, type NextRequest } from "next/server";

/**
 * Einfacher Passwortschutz für das ganze Dashboard (HTTP Basic Auth).
 * Aktiv, sobald DASHBOARD_PASSWORD gesetzt ist. Benutzername ist beliebig.
 * Die Cron-Route ist ausgenommen, sie hat ihr eigenes Geheimnis (CRON_SECRET).
 */
export function proxy(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD;
  if (!password) return NextResponse.next();

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(":") + 1);
      if (given === password) return NextResponse.next();
    } catch {
      // ungültiger Header, unten ablehnen
    }
  }

  return new NextResponse("Passwort erforderlich", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Card Dashboard", charset="UTF-8"' },
  });
}

export const config = {
  // Alles schützen außer Next-interne Dateien, Favicon und die Cron-Route
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/prices/update).*)"],
};
