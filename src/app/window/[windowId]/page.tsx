import { getQueueSnapshot, listWindows } from "@/lib/queue";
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

  if (isNaN(id)) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "#EF4444" }}>Invalid window ID.</p>
        <Link href="/window" style={{ color: "#3B82F6" }}>← Back to windows</Link>
      </div>
    );
  }

  const snapshot = await getQueueSnapshot();
  const win = snapshot.windows.find((w) => w.id === id);

  if (!win) {
    const allWindows = await listWindows();
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "#64748B", marginBottom: 16 }}>Window {id} not found.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
          {allWindows.map((w) => (
            <Link key={w.id} href={`/window/${w.id}`} style={{ color: "#3B82F6" }}>
              {w.name}
            </Link>
          ))}
        </div>
        <Link href="/window" style={{ color: "#94A3B8", fontSize: 13, marginTop: 16, display: "block" }}>← All windows</Link>
      </div>
    );
  }

  return <WindowControlClient windowId={id} initialWindow={win} />;
}
