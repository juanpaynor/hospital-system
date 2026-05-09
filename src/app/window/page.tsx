import { listWindows } from "@/lib/queue";
import Link from "next/link";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function WindowIndexPage() {
  const windows = await listWindows();

  return (
    <div style={{ minHeight: "100vh", background: "#F0F4FF", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
      <div style={{ maxWidth: 480, width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <Image src="/logo-transparent.png" alt="Diagnostic Center" width={400} height={150} style={{ objectFit: "contain", width: "auto", maxWidth: 400, height: "auto", maxHeight: 150 }} priority />
        </div>
        <p style={{ fontSize: 12, fontWeight: 700, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.15em", margin: "0 0 8px" }}>
          Staff Panel
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0F172A", margin: "0 0 24px" }}>
          Select Your Window
        </h1>

        {windows.length === 0 ? (
          <div style={{ background: "white", borderRadius: 16, padding: 28, textAlign: "center", border: "1.5px solid #E2E8F0" }}>
            <p style={{ fontSize: 16, color: "#64748B", margin: "0 0 16px" }}>
              No windows have been set up yet.
            </p>
            <Link
              href="/admin"
              style={{ color: "#1E3A8A", fontWeight: 600, fontSize: 14 }}
            >
              Go to Admin to add windows →
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {windows.map((win) => (
              <Link
                key={win.id}
                href={`/window/${win.id}`}
                style={{ textDecoration: "none" }}
              >
                <div
                  style={{
                    background: "white",
                    borderRadius: 14,
                    padding: "20px 24px",
                    border: "1.5px solid #E2E8F0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    transition: "border-color 0.15s",
                  }}
                >
                  <div>
                    <p style={{ fontSize: 17, fontWeight: 700, color: "#0F172A", margin: 0 }}>
                      {win.name}
                    </p>
                    <p style={{ fontSize: 13, color: "#94A3B8", margin: "3px 0 0" }}>
                      {win.active ? "Online" : "Offline"}
                      {win.serviceId ? "" : " · No service assigned"}
                    </p>
                  </div>
                  <span style={{ fontSize: 20, color: "#CBD5E1" }}>→</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div style={{ marginTop: 24, textAlign: "center" }}>
          <Link href="/admin" style={{ fontSize: 13, color: "#94A3B8", textDecoration: "none" }}>
            ← Back to Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
