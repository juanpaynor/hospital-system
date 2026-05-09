"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SERVICE_COLORS } from "@/lib/queue";

type QueueTicket = {
  id: number;
  code: string;
  serviceId: string | null;
  serviceName: string | null;
  stage: "cashier" | "service";
  createdAt: string;
};

type QueueWindow = {
  id: number;
  name: string;
  windowType: "cashier" | "service";
  serviceId: string | null;
  active: boolean;
  currentTicket: QueueTicket | null;
};

type Service = {
  id: string;
  name: string;
  prefix: string;
  colorIndex: number;
  active: boolean;
  waitingCount: number;
};

export default function WindowControlClient({
  windowId,
  initialWindow,
}: {
  windowId: number;
  initialWindow: QueueWindow;
}) {
  const [win, setWin] = useState<QueueWindow>(initialWindow);
  const [services, setServices] = useState<Service[]>([]);
  const [cashierWaiting, setCashierWaiting] = useState(0);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "ok" | "err" } | null>(null);

  const showMsg = (text: string, type: "ok" | "err") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/queue/status", { cache: "no-store" });
      const data = await res.json();
      const updatedWin = (data.windows ?? []).find((w: QueueWindow) => w.id === windowId);
      if (updatedWin) setWin(updatedWin);
      setServices((data.services ?? []).filter((s: Service) => s.active));
      setCashierWaiting(data.cashierWaiting ?? 0);
    } catch { /* ignore */ }
  }, [windowId]);

  useEffect(() => {
    void refresh();
    const t = setInterval(refresh, 3000);
    return () => clearInterval(t);
  }, [refresh]);

  async function handleCallNext() {
    setLoading(true);
    try {
      const res = await fetch(`/api/queue/window/${windowId}`, { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message ?? "No patients waiting");
      setWin(data.window);
      setSelectedServiceIds([]);
      showMsg(data.ticket ? `Now serving ${data.ticket.code}` : "No patients waiting", data.ticket ? "ok" : "err");
    } catch (err) {
      showMsg(err instanceof Error ? err.message : "No patients waiting", "err");
    } finally {
      setLoading(false);
      void refresh();
    }
  }

  function toggleService(id: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleForward() {
    if (!selectedServiceIds.length || !win.currentTicket) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/queue/window/${windowId}/forward`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceIds: selectedServiceIds }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message ?? "Failed to forward");
      setWin((prev) => ({ ...prev, currentTicket: null }));
      setSelectedServiceIds([]);
      const names = selectedServiceIds
        .map((id) => services.find((s) => s.id === id)?.name)
        .filter(Boolean)
        .join(", ");
      showMsg(`Patient forwarded to ${names}`, "ok");
    } catch (err) {
      showMsg(err instanceof Error ? err.message : "Failed to forward", "err");
    } finally {
      setLoading(false);
      void refresh();
    }
  }

  async function handleToggle() {
    setLoading(true);
    try {
      const res = await fetch(`/api/queue/window/${windowId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !win.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setWin((prev) => ({ ...prev, active: data.window.active }));
      showMsg(data.window.active ? "Window is now online" : "Window is now offline", "ok");
    } catch {
      showMsg("Failed to update status", "err");
    } finally {
      setLoading(false);
    }
  }

  const isCashier = win.windowType === "cashier";
  const assignedService = services.find((s) => s.id === win.serviceId);
  const assignedColor = assignedService ? SERVICE_COLORS[assignedService.colorIndex % SERVICE_COLORS.length] : null;
  const serviceWaiting = assignedService?.waitingCount ?? 0;
  const canCallNext = win.active && (isCashier ? true : !!win.serviceId);
  const canForward = isCashier && !!win.currentTicket && selectedServiceIds.length > 0;

  return (
    <div style={{ minHeight: "100vh", background: "#F0F4FF", padding: "24px" }}>
      <div style={{ maxWidth: 580, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <Image src="/logo-transparent.png" alt="Diagnostic Center" width={320} height={120} style={{ objectFit: "contain", width: "auto", maxWidth: 320, height: "auto", maxHeight: 120, display: "block", margin: "0 auto 16px" }} priority />
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0F172A", margin: 0 }}>{win.name}</h1>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, textTransform: "uppercase", letterSpacing: "0.08em", background: isCashier ? "#DBEAFE" : "#D1FAE5", color: isCashier ? "#1E40AF" : "#065F46" }}>
                {isCashier ? "Cashier" : "Service"}
              </span>
            </div>
            {!isCashier && assignedService && assignedColor && (
              <span style={{ marginTop: 6, display: "inline-block", fontSize: 13, fontWeight: 600, padding: "3px 10px", borderRadius: 6, background: assignedColor.bg, color: assignedColor.text, border: `1px solid ${assignedColor.border}` }}>
                {assignedService.name}
              </span>
            )}
          </div>
          <Link href="/window" style={{ fontSize: 13, color: "#3B82F6", textDecoration: "none", fontWeight: 500 }}>← Windows</Link>
        </div>

        {/* Currently serving */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <p style={{ fontSize: 13, color: "#64748B", fontWeight: 500, margin: "0 0 8px" }}>Now Serving</p>
          <div style={{ fontSize: win.currentTicket ? 88 : 56, fontWeight: 900, color: win.currentTicket ? "#0F172A" : "#E2E8F0", letterSpacing: "0.04em", lineHeight: 1 }}>
            {win.currentTicket?.code ?? "—"}
          </div>
          {win.currentTicket && (
            <p style={{ fontSize: 13, color: "#94A3B8", marginTop: 8 }}>
              {new Date(win.currentTicket.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
        </div>

        {/* Cashier: forward section */}
        {isCashier && (
          <div style={{ background: "white", borderRadius: 16, padding: 20, marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", opacity: win.currentTicket ? 1 : 0.5 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", margin: "0 0 12px" }}>
              Forward Patient to Service
            </p>
            {services.length === 0 ? (
              <p style={{ fontSize: 13, color: "#94A3B8" }}>No services configured yet. Visit Admin.</p>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                  {services.map((s) => {
                    const color = SERVICE_COLORS[s.colorIndex % SERVICE_COLORS.length];
                    const checked = selectedServiceIds.includes(s.id);
                    return (
                      <label
                        key={s.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 14px",
                          borderRadius: 10,
                          border: checked ? `2px solid ${color.border}` : "1.5px solid #E2E8F0",
                          background: checked ? color.bg : "white",
                          cursor: win.currentTicket && !loading ? "pointer" : "not-allowed",
                          opacity: win.currentTicket ? 1 : 0.5,
                          transition: "background 0.15s, border-color 0.15s",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!win.currentTicket || loading}
                          onChange={() => toggleService(s.id)}
                          style={{ width: 16, height: 16, accentColor: color.text, cursor: "pointer" }}
                        />
                        <span style={{ fontSize: 12, fontWeight: 800, padding: "2px 8px", borderRadius: 6, background: color.bg, color: color.text, border: `1px solid ${color.border}` }}>
                          {s.prefix}
                        </span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: "#0F172A", flex: 1 }}>
                          {s.name}
                        </span>
                        <span style={{ fontSize: 13, color: "#64748B" }}>
                          {s.waitingCount} waiting
                        </span>
                      </label>
                    );
                  })}
                </div>
                <button
                  onClick={handleForward}
                  disabled={!canForward || loading}
                  style={{ width: "100%", background: canForward ? "#059669" : "#E2E8F0", color: canForward ? "white" : "#94A3B8", border: "none", borderRadius: 10, padding: "12px", fontSize: 15, fontWeight: 700, cursor: canForward ? "pointer" : "not-allowed" }}
                >
                  {selectedServiceIds.length > 1
                    ? `Forward to ${selectedServiceIds.length} Services →`
                    : "Forward to Service →"}
                </button>
              </>
            )}
            {!win.currentTicket && (
              <p style={{ fontSize: 12, color: "#94A3B8", marginTop: 8 }}>Call a patient first before forwarding.</p>
            )}
          </div>
        )}

        {/* Service window: queue info */}
        {!isCashier && (
          <div style={{ background: "white", borderRadius: 16, padding: 20, marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            {assignedService && assignedColor ? (
              <div style={{ padding: "10px 14px", borderRadius: 10, background: assignedColor.bg, border: `1px solid ${assignedColor.border}` }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: assignedColor.text }}>
                  {serviceWaiting} patient{serviceWaiting !== 1 ? "s" : ""} waiting for {assignedService.name}
                </span>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: "#F59E0B", fontWeight: 500, margin: 0 }}>
                No service assigned. Ask admin to assign a service to this window.
              </p>
            )}
          </div>
        )}

        {/* Cashier queue count */}
        {isCashier && (
          <div style={{ background: "#EFF6FF", borderRadius: 12, padding: "12px 16px", marginBottom: 16, border: "1px solid #BFDBFE" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#1E40AF" }}>
              {cashierWaiting} patient{cashierWaiting !== 1 ? "s" : ""} waiting for registration
            </span>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleCallNext}
            disabled={loading || !canCallNext}
            style={{ flex: 1, background: "#1E3A8A", color: "white", border: "none", borderRadius: 12, padding: "16px", fontSize: 16, fontWeight: 700, cursor: "pointer", opacity: loading || !canCallNext ? 0.4 : 1 }}
          >
            Call Next Patient
          </button>
          <button
            onClick={handleToggle}
            disabled={loading}
            style={{ background: win.active ? "#FEF2F2" : "#F0FDF4", color: win.active ? "#DC2626" : "#16A34A", border: `1.5px solid ${win.active ? "#FECACA" : "#BBF7D0"}`, borderRadius: 12, padding: "16px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", opacity: loading ? 0.5 : 1 }}
          >
            {win.active ? "Go Offline" : "Go Online"}
          </button>
        </div>

        {message && (
          <div style={{ marginTop: 14, padding: "12px 16px", borderRadius: 10, background: message.type === "ok" ? "#F0FDF4" : "#FEF2F2", color: message.type === "ok" ? "#166534" : "#991B1B", fontSize: 14, fontWeight: 500, border: `1px solid ${message.type === "ok" ? "#BBF7D0" : "#FECACA"}`, textAlign: "center" }}>
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
