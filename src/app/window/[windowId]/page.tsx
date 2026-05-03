import { listWindows } from "@/lib/queue";
import WindowControlClient from "./window-control-client";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function WindowPage({
  params,
}: {
  params: Promise<{ windowId: string }>;
}) {
  const { windowId } = await params;
  const id = parseInt(windowId, 10);

  const windows = await listWindows();
  const win = windows.find((w) => w.id === id);

  if (!win) {
    return (
      <div style={{ minHeight: "100vh", background: "#F0F4FF", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
        <div style={{ maxWidth: 480, width: "100%", textAlign: "center" }}>
          <p style={{ fontSize: 20, fontWeight: 700, color: "#0F172A", margin: "0 0 8px" }}>Window {id} not found</p>
          {windows.length > 0 ? (
            <>
              <p style={{ color: "#64748B", margin: "0 0 24px" }}>Choose an available window:</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {windows.map((w) => (
                  <Link key={w.id} href={`/window/${w.id}`} style={{ textDecoration: "none" }}>
                    <div style={{ background: "white", borderRadius: 12, padding: "16px 20px", border: "1.5px solid #E2E8F0", fontSize: 15, fontWeight: 600, color: "#1E3A8A" }}>
                      {w.name} →
                    </div>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <>
              <p style={{ color: "#64748B", margin: "0 0 16px" }}>No windows have been set up yet.</p>
              <Link href="/admin" style={{ color: "#3B82F6", fontWeight: 600 }}>Go to Admin to add windows →</Link>
            </>
          )}
        </div>
      </div>
    );
  }

  return <WindowControlClient windowId={id} initialWindow={win} />;
}
