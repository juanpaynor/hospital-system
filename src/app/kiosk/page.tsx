"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type IssuedTicket = { code: string; createdAt: string };
type Phase = "idle" | "issuing" | "ready" | "printing";

const AUTO_RESET_MS = 15000;

export default function KioskPage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [ticket, setTicket] = useState<IssuedTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const resetKiosk = useCallback(() => {
    setPhase("idle");
    setTicket(null);
    setError(null);
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
  }, []);

  const scheduleReset = useCallback(() => {
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(resetKiosk, AUTO_RESET_MS);
  }, [resetKiosk]);

  const triggerPrint = useCallback(() => {
    setPhase("printing");
    window.print();
  }, []);

  useEffect(() => {
    const onAfterPrint = () => { setPhase("ready"); scheduleReset(); };
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("afterprint", onAfterPrint);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, [scheduleReset]);

  async function handleGetTicket() {
    if (phase !== "idle") return;
    setPhase("issuing");
    setError(null);
    try {
      const res = await fetch("/api/queue/ticket", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to issue ticket");
      setTicket(data.ticket);
      setPhase("ready");
      window.setTimeout(triggerPrint, 150);
    } catch (err) {
      setPhase("idle");
      setError(err instanceof Error ? err.message : "Unable to issue ticket. Please try again.");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0F1A40", display: "flex", flexDirection: "column" }}>
      <style>{`
        @media print {
          @page { size: 80mm auto; margin: 0; }
          .kiosk-ui  { display: none !important; }
          .kiosk-ticket { display: block !important; }
        }
        .kiosk-ticket { display: none; }
      `}</style>

      {/* Header */}
      <div className="kiosk-ui" style={{ padding: "28px 40px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <p style={{ color: "#93C5FD", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.2em", margin: 0 }}>
          Diagnostic Center
        </p>
        <h1 style={{ color: "white", fontSize: 30, fontWeight: 800, margin: "6px 0 0" }}>
          Queue Ticket Kiosk
        </h1>
      </div>

      {/* Main */}
      <div className="kiosk-ui" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 32px", gap: 24 }}>

        {/* Idle / Error */}
        {(phase === "idle") && (
          <>
            <p style={{ color: error ? "#FCA5A5" : "#94A3B8", fontSize: 18, textAlign: "center", maxWidth: 400, margin: 0 }}>
              {error ?? "Tap the button below to get your queue number."}
            </p>
            <button
              onClick={handleGetTicket}
              style={{
                background: "#3B82F6",
                color: "white",
                border: "none",
                borderRadius: 24,
                padding: "32px 64px",
                fontSize: 26,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 8px 40px rgba(59,130,246,0.4)",
                letterSpacing: "-0.01em",
              }}
            >
              Get Queue Number
            </button>
            <p style={{ color: "#334155", fontSize: 13, textAlign: "center", maxWidth: 320, margin: 0 }}>
              You will be called to the cashier first before proceeding to your service.
            </p>
          </>
        )}

        {phase === "issuing" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "white", fontSize: 22, fontWeight: 600 }}>Generating your ticket...</p>
          </div>
        )}

        {(phase === "ready" || phase === "printing") && ticket && (
          <div style={{ textAlign: "center", maxWidth: 420, width: "100%" }}>
            <div style={{ background: "white", borderRadius: 24, padding: "40px 32px", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", marginBottom: 24 }}>
              <p style={{ fontSize: 13, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.15em", margin: 0 }}>
                Your Queue Number
              </p>
              <p style={{ fontSize: 100, fontWeight: 900, color: "#0F172A", letterSpacing: "0.04em", lineHeight: 1, margin: "16px 0" }}>
                {ticket.code}
              </p>
              <p style={{ fontSize: 13, color: "#94A3B8", margin: 0 }}>
                Issued: {new Date(ticket.createdAt).toLocaleTimeString()}
              </p>
              <p style={{ fontSize: 14, color: "#475569", margin: "12px 0 0", lineHeight: 1.6 }}>
                Please wait to be called to the <strong>cashier</strong> first.
              </p>
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={triggerPrint} disabled={phase === "printing"}
                style={{ background: "#1E3A8A", color: "white", border: "none", borderRadius: 12, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer", opacity: phase === "printing" ? 0.5 : 1 }}>
                Print Ticket
              </button>
              <button onClick={resetKiosk}
                style={{ background: "rgba(255,255,255,0.08)", color: "#CBD5E1", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 12, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
                New Customer
              </button>
            </div>
            <p style={{ color: "#334155", fontSize: 13, marginTop: 16 }}>
              Resets in {AUTO_RESET_MS / 1000} seconds
            </p>
          </div>
        )}
      </div>

      {/* Print-only ticket */}
      {ticket && (
        <div className="kiosk-ticket" style={{ textAlign: "center", padding: "20px 16px", fontFamily: "monospace" }}>
          <p style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "#555" }}>
            Diagnostic Center — Queue Ticket
          </p>
          <p style={{ fontSize: 80, fontWeight: 900, letterSpacing: "0.05em", margin: "20px 0", color: "#000", lineHeight: 1 }}>
            {ticket.code}
          </p>
          <p style={{ fontSize: 12, color: "#444", marginTop: 12 }}>
            {new Date(ticket.createdAt).toLocaleString()}
          </p>
          <p style={{ fontSize: 12, color: "#444", marginTop: 8, borderTop: "1px dashed #ccc", paddingTop: 12 }}>
            Please wait to be called to the cashier first.
          </p>
        </div>
      )}
    </div>
  );
}
