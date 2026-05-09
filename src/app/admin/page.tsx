"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SERVICE_COLORS } from "@/lib/queue";

type Service = {
  id: string;
  name: string;
  prefix: string;
  colorIndex: number;
  active: boolean;
};

type QueueWindow = {
  id: number;
  name: string;
  windowType: "cashier" | "service";
  serviceId: string | null;
  active: boolean;
};

export default function AdminPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [windows, setWindows] = useState<QueueWindow[]>([]);
  const [loading, setLoading] = useState(true);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrefix, setNewServicePrefix] = useState("");
  const [newWindowName, setNewWindowName] = useState("");
  const [newWindowType, setNewWindowType] = useState<"cashier" | "service">("service");
  const [busy, setBusy] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    const [sRes, wRes] = await Promise.all([
      fetch("/api/admin/services"),
      fetch("/api/admin/windows"),
    ]);
    const sData = await sRes.json();
    const wData = await wRes.json();
    setServices(sData.services ?? []);
    setWindows(wData.windows ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void fetchData(); }, [fetchData]);

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!newServiceName.trim() || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newServiceName.trim(), prefix: newServicePrefix.trim() || undefined }),
      });
      if (!res.ok) throw new Error();
      setNewServiceName(""); setNewServicePrefix("");
      await fetchData();
      showToast("Service added");
    } catch { showToast("Failed to add service"); }
    finally { setBusy(false); }
  }

  async function handleToggleService(id: string, active: boolean) {
    try {
      await fetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      await fetchData();
    } catch { showToast("Failed to update service"); }
  }

  async function handleDeleteService(id: string) {
    if (!confirm("Delete this service? All its waiting tickets will also be removed.")) return;
    try {
      await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      await fetchData();
      showToast("Service deleted");
    } catch { showToast("Failed to delete service"); }
  }

  async function handleAddWindow(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/windows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newWindowName.trim() || undefined,
          windowType: newWindowType,
        }),
      });
      if (!res.ok) throw new Error();
      setNewWindowName("");
      await fetchData();
      showToast("Window added");
    } catch { showToast("Failed to add window"); }
    finally { setBusy(false); }
  }

  async function handleAssignService(windowId: number, serviceId: string | null) {
    try {
      await fetch(`/api/admin/windows/${windowId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId }),
      });
      await fetchData();
    } catch { showToast("Failed to assign service"); }
  }

  async function handleDeleteWindow(id: number) {
    if (!confirm("Remove this window?")) return;
    try {
      await fetch(`/api/admin/windows/${id}`, { method: "DELETE" });
      await fetchData();
      showToast("Window removed");
    } catch { showToast("Failed to remove window"); }
  }

  async function handleReset() {
    if (!resetConfirm) { setResetConfirm(true); return; }
    setBusy(true);
    try {
      await fetch("/api/admin/reset", { method: "POST" });
      setResetConfirm(false);
      await fetchData();
      showToast("All queues reset — ready for the new day");
    } catch { showToast("Failed to reset queues"); }
    finally { setBusy(false); }
  }

  function handleTestPrint() {
    const popup = window.open("", "_blank", "width=420,height=560");
    if (!popup) { showToast("Allow pop-ups for this page to print a test ticket"); return; }
    popup.document.write(`<!DOCTYPE html><html><head><style>
      body{font-family:monospace;text-align:center;padding:24px;margin:0;}
      @media print{@page{size:80mm auto;margin:0;}body{padding:8px;}}
    </style></head><body>
      <p style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#555;margin:0 0 4px;">
        Diagnostic Center &mdash; Queue Ticket
      </p>
      <p style="font-size:11px;color:#888;margin:0 0 16px;">*** TEST PRINT ***</p>
      <p style="font-size:80px;font-weight:900;margin:0 0 16px;letter-spacing:.05em;color:#000;line-height:1;">001</p>
      <p style="font-size:12px;color:#444;margin:0 0 12px;">${new Date().toLocaleString()}</p>
      <p style="font-size:12px;color:#444;margin:0;border-top:1px dashed #ccc;padding-top:12px;">
        Please wait to be called to the cashier first.
      </p>
      <script>window.onload=function(){window.print();window.onafterprint=function(){window.close();};}<\/script>
    </body></html>`);
    popup.document.close();
  }

  const autoPrefix = (name: string) =>
    name.trim() ? name.trim().split(/\s+/).map((w) => w[0]).join("").toUpperCase() : "";

  const cashierWindows = windows.filter((w) => w.windowType === "cashier");
  const serviceWindows = windows.filter((w) => w.windowType === "service");

  if (loading) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#64748B" }}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F0F4FF", padding: "24px" }}>
      {toast && (
        <div style={{ position: "fixed", top: 24, right: 24, background: "#1E3A8A", color: "white", padding: "12px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500, zIndex: 9999, boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
          {toast}
        </div>
      )}

      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <Image src="/logo-transparent.png" alt="Diagnostic Center" width={320} height={120} style={{ objectFit: "contain", width: "auto", maxWidth: 320, height: "auto", maxHeight: 120, display: "block", marginBottom: 10 }} priority />
            <h1 style={{ fontSize: 28, fontWeight: 700, color: "#0F172A", margin: 0 }}>Queue Administration</h1>
          </div>
          <Link href="/" style={{ fontSize: 14, color: "#3B82F6", textDecoration: "none", fontWeight: 500 }}>← Home</Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>

          {/* ── Services ── */}
          <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#0F172A", marginBottom: 20 }}>Services</h2>

            {services.length === 0 ? (
              <p style={{ color: "#94A3B8", fontSize: 14, marginBottom: 20 }}>No services yet. Add one below.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
                {services.map((svc) => {
                  const color = SERVICE_COLORS[svc.colorIndex % SERVICE_COLORS.length];
                  return (
                    <div key={svc.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 10, border: `1px solid ${svc.active ? color.border : "#E2E8F0"}`, background: svc.active ? color.bg : "#F8FAFC", opacity: svc.active ? 1 : 0.7 }}>
                      <span style={{ background: svc.active ? color.text : "#94A3B8", color: "white", borderRadius: 6, padding: "2px 8px", fontSize: 12, fontWeight: 700, minWidth: 36, textAlign: "center" }}>{svc.prefix}</span>
                      <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: "#0F172A" }}>{svc.name}</span>
                      <button onClick={() => handleToggleService(svc.id, svc.active)} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, border: "none", cursor: "pointer", fontWeight: 600, background: svc.active ? "#D1FAE5" : "#F1F5F9", color: svc.active ? "#065F46" : "#64748B" }}>
                        {svc.active ? "Active" : "Paused"}
                      </button>
                      <button onClick={() => handleDeleteService(svc.id)} style={{ fontSize: 16, background: "none", border: "none", cursor: "pointer", color: "#CBD5E1", padding: "0 4px" }}>✕</button>
                    </div>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleAddService} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <input
                type="text" placeholder="Service name (e.g. Blood Test)"
                value={newServiceName}
                onChange={(e) => { setNewServiceName(e.target.value); if (!newServicePrefix) setNewServicePrefix(autoPrefix(e.target.value)); }}
                style={{ padding: "10px 12px", borderRadius: 8, border: "1.5px solid #E2E8F0", fontSize: 14, outline: "none" }}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <input type="text" placeholder="Prefix (auto)" maxLength={4} value={newServicePrefix} onChange={(e) => setNewServicePrefix(e.target.value.toUpperCase())}
                  style={{ padding: "10px 12px", borderRadius: 8, border: "1.5px solid #E2E8F0", fontSize: 14, width: 100, outline: "none", fontWeight: 700 }} />
                <button type="submit" disabled={!newServiceName.trim() || busy}
                  style={{ flex: 1, background: "#1E3A8A", color: "white", border: "none", borderRadius: 8, padding: "10px", fontSize: 14, fontWeight: 600, cursor: "pointer", opacity: !newServiceName.trim() || busy ? 0.5 : 1 }}>
                  Add Service
                </button>
              </div>
            </form>
          </div>

          {/* ── Windows ── */}
          <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>Windows</h2>
            <p style={{ fontSize: 13, color: "#64748B", marginBottom: 20 }}>
              <strong>Cashier</strong> windows handle payment/registration first. <strong>Service</strong> windows handle specific tests.
            </p>

            {/* Cashier windows */}
            {cashierWindows.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#1E3A8A", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 8px" }}>Cashier / Registration</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {cashierWindows.map((win) => (
                    <WindowRow key={win.id} win={win} services={[]} onDelete={handleDeleteWindow} onAssign={handleAssignService} />
                  ))}
                </div>
              </div>
            )}

            {/* Service windows */}
            {serviceWindows.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#065F46", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 8px" }}>Service Windows</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {serviceWindows.map((win) => (
                    <WindowRow key={win.id} win={win} services={services} onDelete={handleDeleteWindow} onAssign={handleAssignService} />
                  ))}
                </div>
              </div>
            )}

            {windows.length === 0 && (
              <p style={{ color: "#94A3B8", fontSize: 14, marginBottom: 16 }}>No windows yet. Add one below.</p>
            )}

            <form onSubmit={handleAddWindow} style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 8, borderTop: "1px solid #F1F5F9" }}>
              <div style={{ display: "flex", gap: 8 }}>
                {/* Type selector */}
                <div style={{ display: "flex", borderRadius: 8, border: "1.5px solid #E2E8F0", overflow: "hidden" }}>
                  {(["cashier", "service"] as const).map((type) => (
                    <button key={type} type="button" onClick={() => setNewWindowType(type)}
                      style={{ padding: "8px 14px", fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer", background: newWindowType === type ? "#1E3A8A" : "white", color: newWindowType === type ? "white" : "#64748B", textTransform: "capitalize" }}>
                      {type}
                    </button>
                  ))}
                </div>
                <input type="text" placeholder="Window name (optional)" value={newWindowName} onChange={(e) => setNewWindowName(e.target.value)}
                  style={{ flex: 1, padding: "10px 12px", borderRadius: 8, border: "1.5px solid #E2E8F0", fontSize: 14, outline: "none" }} />
              </div>
              <button type="submit" disabled={busy}
                style={{ background: "#1E3A8A", color: "white", border: "none", borderRadius: 8, padding: "10px", fontSize: 14, fontWeight: 600, cursor: "pointer", opacity: busy ? 0.5 : 1 }}>
                Add {newWindowType === "cashier" ? "Cashier" : "Service"} Window
              </button>
            </form>
          </div>
        </div>

        {/* Printer Setup */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", borderLeft: "4px solid #3B82F6", marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>Printer Setup</h2>
          <p style={{ fontSize: 13, color: "#64748B", margin: "0 0 20px" }}>One-time setup — do this on the kiosk computer before going live.</p>
          <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
            <ol style={{ flex: 1, fontSize: 13, color: "#334155", lineHeight: 1.8, margin: 0, paddingLeft: 20 }}>
              <li><strong>Connect your printer</strong> — plug in and power on your receipt or ticket printer.</li>
              <li><strong>Set it as the default printer</strong> — macOS: System Settings → Printers &amp; Scanners. Windows: Settings → Bluetooth &amp; Devices → Printers.</li>
              <li><strong>Open the kiosk page</strong> in the browser you will use for the kiosk.</li>
              <li><strong>Press Cmd+P / Ctrl+P</strong> to open print settings, then select your printer.</li>
              <li><strong>Set the paper size</strong> to match your roll (80 mm × any for thermal printers, or A4 for laser).</li>
              <li><strong>Disable headers and footers</strong> — in More settings, uncheck Headers and footers.</li>
              <li><strong>Print a test ticket</strong> using the button to verify everything looks correct.</li>
            </ol>
            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <button
                onClick={handleTestPrint}
                style={{ background: "#3B82F6", color: "white", border: "none", borderRadius: 10, padding: "14px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", marginBottom: 8 }}
              >
                Print Test Ticket
              </button>
              <p style={{ fontSize: 12, color: "#94A3B8", margin: 0, maxWidth: 160 }}>
                Opens a sample ticket in a new window and prints it.
              </p>
            </div>
          </div>
        </div>

        {/* Daily Reset */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", borderLeft: "4px solid #EF4444" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>Daily Reset</h2>
              <p style={{ fontSize: 13, color: "#64748B", margin: 0 }}>Clears all tickets, resets counters to 001. Use at the start of each day.</p>
            </div>
            <button onClick={handleReset} disabled={busy}
              style={{ background: resetConfirm ? "#EF4444" : "#FEF2F2", color: resetConfirm ? "white" : "#EF4444", border: "1.5px solid #FCA5A5", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", opacity: busy ? 0.5 : 1 }}>
              {resetConfirm ? "Confirm Reset" : "Reset All Queues"}
            </button>
          </div>
          {resetConfirm && (
            <p style={{ marginTop: 12, fontSize: 13, color: "#EF4444", fontWeight: 500 }}>
              Click again to confirm. This cannot be undone.{" "}
              <button onClick={() => setResetConfirm(false)} style={{ background: "none", border: "none", color: "#64748B", cursor: "pointer", fontSize: 13 }}>Cancel</button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function WindowRow({
  win, services, onDelete, onAssign,
}: {
  win: QueueWindow;
  services: Service[];
  onDelete: (id: number) => void;
  onAssign: (id: number, serviceId: string | null) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "#FAFAFA" }}>
      <span style={{ fontSize: 13, fontWeight: 700, color: win.windowType === "cashier" ? "#1E3A8A" : "#065F46", minWidth: 80 }}>{win.name}</span>
      {win.windowType === "service" ? (
        <select value={win.serviceId ?? ""} onChange={(e) => onAssign(win.id, e.target.value || null)}
          style={{ flex: 1, padding: "6px 8px", borderRadius: 6, border: "1.5px solid #E2E8F0", fontSize: 13, color: win.serviceId ? "#0F172A" : "#94A3B8", background: "white", outline: "none" }}>
          <option value="">— No service assigned —</option>
          {services.map((s) => <option key={s.id} value={s.id}>[{s.prefix}] {s.name}</option>)}
        </select>
      ) : (
        <span style={{ flex: 1, fontSize: 12, color: "#94A3B8", fontStyle: "italic" }}>Handles registration &amp; payment</span>
      )}
      <Link href={`/window/${win.id}`} style={{ fontSize: 12, color: "#3B82F6", textDecoration: "none", fontWeight: 500, whiteSpace: "nowrap" }}>Open →</Link>
      <button onClick={() => onDelete(win.id)} style={{ fontSize: 16, background: "none", border: "none", cursor: "pointer", color: "#CBD5E1", padding: "0 4px" }}>✕</button>
    </div>
  );
}
