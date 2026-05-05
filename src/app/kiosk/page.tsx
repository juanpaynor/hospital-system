"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

type IssuedTicket = { code: string; createdAt: string };
type Phase = "idle" | "issuing" | "ready" | "printing";

const AUTO_RESET_MS = 15000;

export default function KioskPage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [ticket, setTicket] = useState<IssuedTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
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

    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);

    return () => {
      window.removeEventListener("afterprint", onAfterPrint);
      document.removeEventListener("fullscreenchange", onFsChange);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, [scheduleReset]);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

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
    <div style={{ minHeight: "100vh", background: "white", display: "flex", flexDirection: "column" }}>
      <style>{`
        @media print {
          @page { size: 80mm auto; margin: 0; }
          .kiosk-ui     { display: none !important; }
          .kiosk-ticket { display: block !important; }
        }
        .kiosk-ticket { display: none; }
      `}</style>

      {/* Fullscreen button */}
      <button
        className="kiosk-ui"
        onClick={toggleFullscreen}
        title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          zIndex: 50,
          background: "rgba(0,0,0,0.06)",
          border: "none",
          borderRadius: 8,
          padding: "8px 10px",
          cursor: "pointer",
          color: "#64748B",
          fontSize: 18,
          lineHeight: 1,
        }}
      >
        {isFullscreen ? "⛶" : "⛶"}
      </button>

      {/* Logo header */}
      <div
        className="kiosk-ui"
        style={{ display: "flex", justifyContent: "center", padding: "48px 32px 0" }}
      >
        <Image
          src="/logo-transparent.png"
          alt="Diagnostic Center"
          width={480}
          height={180}
          style={{ objectFit: "contain", width: "auto", maxWidth: 480, height: "auto", maxHeight: 180 }}
          priority
        />
      </div>

      {/* Main UI */}
      <div
        className="kiosk-ui"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 32px 48px",
          gap: 28,
        }}
      >
        {/* Idle / Error */}
        {phase === "idle" && (
          <>
            <p style={{ color: error ? "#DC2626" : "#64748B", fontSize: 18, textAlign: "center", maxWidth: 400, margin: 0 }}>
              {error ?? "Tap the button below to get your queue number."}
            </p>
            <button
              onClick={handleGetTicket}
              style={{
                background: "#1E3A8A",
                color: "white",
                border: "none",
                borderRadius: 24,
                padding: "32px 72px",
                fontSize: 26,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 8px 40px rgba(30,58,138,0.25)",
                letterSpacing: "-0.01em",
              }}
            >
              Get Queue Number
            </button>
            <p style={{ color: "#CBD5E1", fontSize: 13, textAlign: "center", maxWidth: 320, margin: 0 }}>
              You will be called to the cashier first before proceeding to your service.
            </p>
          </>
        )}

        {phase === "issuing" && (
          <p style={{ color: "#64748B", fontSize: 22, fontWeight: 600 }}>Generating your ticket...</p>
        )}

        {(phase === "ready" || phase === "printing") && ticket && (
          <div style={{ textAlign: "center", maxWidth: 420, width: "100%" }}>
            <div style={{ background: "#F8FAFC", borderRadius: 24, padding: "40px 32px", border: "1.5px solid #E2E8F0", marginBottom: 24 }}>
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
              <button
                onClick={triggerPrint}
                disabled={phase === "printing"}
                style={{ background: "#1E3A8A", color: "white", border: "none", borderRadius: 12, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer", opacity: phase === "printing" ? 0.5 : 1 }}
              >
                Print Ticket
              </button>
              <button
                onClick={resetKiosk}
                style={{ background: "white", color: "#64748B", border: "1.5px solid #E2E8F0", borderRadius: 12, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}
              >
                New Customer
              </button>
            </div>
            <p style={{ color: "#CBD5E1", fontSize: 13, marginTop: 16 }}>
              Resets in {AUTO_RESET_MS / 1000} seconds
            </p>
          </div>
        )}
      </div>

      {/* Print-only receipt */}
      {ticket && (
        <div className="kiosk-ticket" style={{ textAlign: "center", padding: "20px 16px", fontFamily: "monospace" }}>
          <p style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "#555", margin: "0 0 4px" }}>
            Diagnostic Center — Queue Ticket
          </p>
          <p style={{ fontSize: 80, fontWeight: 900, letterSpacing: "0.05em", margin: "16px 0", color: "#000", lineHeight: 1 }}>
            {ticket.code}
          </p>
          <p style={{ fontSize: 12, color: "#444", margin: 0 }}>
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
