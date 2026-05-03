"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SERVICE_COLORS } from "@/lib/queue";

type QueueTicket = {
  id: number;
  code: string;
  serviceId: string;
  serviceName: string;
  createdAt: string;
};

type QueueWindow = {
  id: number;
  name: string;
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

type RecentCall = {
  id: number;
  ticket: QueueTicket;
  windowId: number;
  windowName: string;
  calledAt: string;
};

type Snapshot = {
  services: Service[];
  windows: QueueWindow[];
  recentCalls: RecentCall[];
  totalWaiting: number;
};

function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.88;
  utterance.pitch = 1;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}

export default function MonitorPage() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [time, setTime] = useState("");
  const [flashWindowId, setFlashWindowId] = useState<number | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const lastCallIdRef = useRef<number | null>(null);
  const announcementTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const handleNewCall = useCallback(
    (call: RecentCall) => {
      // Flash the window card
      setFlashWindowId(call.windowId);
      setTimeout(() => setFlashWindowId(null), 3000);

      setAnnouncement(call.windowName);
      if (announcementTimerRef.current) clearTimeout(announcementTimerRef.current);
      announcementTimerRef.current = window.setTimeout(() => setAnnouncement(null), 6000);

      if (voiceEnabled) {
        const service = call.ticket.serviceName ? ` for ${call.ticket.serviceName}` : "";
        speak(`Number ${call.ticket.code}. Please proceed to ${call.windowName}${service}.`);
      }
    },
    [voiceEnabled]
  );

  useEffect(() => {
    async function refresh() {
      try {
        const res = await fetch("/api/queue/status", { cache: "no-store" });
        if (!res.ok) return;
        const snapshot: Snapshot = await res.json();
        setData(snapshot);

        const latest = snapshot.recentCalls[0];
        if (latest && latest.id !== lastCallIdRef.current) {
          lastCallIdRef.current = latest.id;
          handleNewCall(latest);
        }
      } catch {
        /* ignore */
      }
    }

    void refresh();
    const timer = setInterval(refresh, 2000);
    return () => clearInterval(timer);
  }, [handleNewCall]);

  const enableVoice = () => {
    // Warm up speech synthesis with a silent utterance to unlock the audio context
    const warmup = new SpeechSynthesisUtterance(" ");
    warmup.volume = 0;
    window.speechSynthesis.speak(warmup);
    setVoiceEnabled(true);
  };

  const latestCall = data?.recentCalls[0] ?? null;

  return (
    <>
      <style>{`
        @keyframes slideDown {
          from { transform: translateY(-100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes pulse-border {
          0%, 100% { box-shadow: 0 0 0 0 rgba(59,130,246,0.4); }
          50%       { box-shadow: 0 0 0 8px rgba(59,130,246,0); }
        }
        .window-flash {
          animation: pulse-border 0.7s ease-in-out 3;
        }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background: "white",
          color: "#0F172A",
          display: "flex",
          flexDirection: "column",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Voice enable overlay — shown until staff taps */}
        {!voiceEnabled && (
          <div
            onClick={enableVoice}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15,23,42,0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
              cursor: "pointer",
            }}
          >
            <div
              style={{
                background: "white",
                borderRadius: 20,
                padding: "40px 56px",
                textAlign: "center",
                boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔊</div>
              <p style={{ fontSize: 22, fontWeight: 800, color: "#0F172A", margin: "0 0 8px" }}>
                Tap to Enable Voice
              </p>
              <p style={{ fontSize: 15, color: "#64748B", margin: 0 }}>
                The monitor will announce ticket numbers out loud.
              </p>
            </div>
          </div>
        )}

        {/* Announcement banner */}
        {announcement && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              background: "#1E3A8A",
              color: "white",
              padding: "18px 40px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              zIndex: 900,
              animation: "slideDown 0.35s ease",
              boxShadow: "0 4px 24px rgba(30,58,138,0.3)",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", opacity: 0.7, whiteSpace: "nowrap" }}>
              Now Serving
            </span>
            <span style={{ fontSize: 36, fontWeight: 900, letterSpacing: "0.06em" }}>
              {latestCall?.ticket.code}
            </span>
            <span style={{ fontSize: 16, opacity: 0.7, marginRight: "auto" }}>
              {latestCall?.ticket.serviceName}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", opacity: 0.7, whiteSpace: "nowrap" }}>
              Please proceed to
            </span>
            <span style={{ fontSize: 28, fontWeight: 900 }}>
              {latestCall?.windowName}
            </span>
          </div>
        )}

        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 32px",
            borderBottom: "1.5px solid #E2E8F0",
            background: "white",
          }}
        >
          <div>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.2em" }}>
              Diagnostic Center
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 22, fontWeight: 800, color: "#0F172A" }}>
              Queue Monitor
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            {voiceEnabled && (
              <button
                onClick={() => setVoiceEnabled(false)}
                style={{
                  background: "#F0FDF4",
                  border: "1px solid #BBF7D0",
                  color: "#166534",
                  borderRadius: 20,
                  padding: "6px 14px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                🔊 Voice On
              </button>
            )}
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontSize: 30, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: "#0F172A" }}>
                {time}
              </p>
              <p style={{ margin: 0, fontSize: 13, color: "#64748B" }}>
                {data ? `${data.totalWaiting} waiting` : "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Windows grid */}
        <div style={{ flex: 1, padding: "24px 32px", display: "flex", flexDirection: "column", gap: 24 }}>
          {!data ? (
            <p style={{ color: "#94A3B8", textAlign: "center", marginTop: 60 }}>Loading...</p>
          ) : data.windows.length === 0 ? (
            <p style={{ color: "#94A3B8", textAlign: "center", marginTop: 60 }}>
              No windows configured. Visit Admin to set up.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${Math.min(data.windows.length, 4)}, 1fr)`,
                gap: 16,
              }}
            >
              {data.windows.map((win) => {
                const svc = data.services.find((s) => s.id === win.serviceId);
                const color = svc ? SERVICE_COLORS[svc.colorIndex % SERVICE_COLORS.length] : null;
                const isFlashing = flashWindowId === win.id;

                return (
                  <div
                    key={win.id}
                    className={isFlashing ? "window-flash" : ""}
                    style={{
                      background: isFlashing ? "#EFF6FF" : "#FAFAFA",
                      border: isFlashing ? "2px solid #3B82F6" : "1.5px solid #E2E8F0",
                      borderRadius: 20,
                      padding: "24px",
                      transition: "background 0.4s, border-color 0.4s",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {/* Window header */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        {win.name}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "3px 10px",
                          borderRadius: 20,
                          background: win.active ? "#D1FAE5" : "#F1F5F9",
                          color: win.active ? "#065F46" : "#94A3B8",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {win.active ? "Online" : "Offline"}
                      </span>
                    </div>

                    {/* Service badge */}
                    {svc && color ? (
                      <span
                        style={{
                          display: "inline-block",
                          fontSize: 12,
                          fontWeight: 700,
                          padding: "4px 12px",
                          borderRadius: 8,
                          background: color.bg,
                          color: color.text,
                          border: `1px solid ${color.border}`,
                          alignSelf: "flex-start",
                        }}
                      >
                        {svc.name}
                      </span>
                    ) : (
                      <span style={{ fontSize: 12, color: "#CBD5E1" }}>No service assigned</span>
                    )}

                    {/* Ticket number */}
                    <div
                      style={{
                        fontSize: win.currentTicket ? 72 : 48,
                        fontWeight: 900,
                        letterSpacing: "0.04em",
                        color: win.currentTicket ? "#0F172A" : "#E2E8F0",
                        lineHeight: 1,
                        marginTop: 4,
                      }}
                    >
                      {win.currentTicket?.code ?? "—"}
                    </div>

                    {win.currentTicket && (
                      <p style={{ margin: 0, fontSize: 12, color: "#94A3B8" }}>
                        Called{" "}
                        {new Date(win.currentTicket.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Service queue counts */}
          {data && data.services.filter((s) => s.active).length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                paddingTop: 12,
                borderTop: "1.5px solid #E2E8F0",
              }}
            >
              {data.services
                .filter((s) => s.active)
                .map((svc) => {
                  const color = SERVICE_COLORS[svc.colorIndex % SERVICE_COLORS.length];
                  return (
                    <div
                      key={svc.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 16px",
                        borderRadius: 12,
                        background: color.bg,
                        border: `1px solid ${color.border}`,
                      }}
                    >
                      <span style={{ fontSize: 11, fontWeight: 800, color: color.text, letterSpacing: "0.08em" }}>
                        {svc.prefix}
                      </span>
                      <span style={{ fontSize: 13, color: color.text, fontWeight: 600 }}>
                        {svc.name}
                      </span>
                      <span style={{ fontSize: 22, fontWeight: 900, color: svc.waitingCount > 0 ? color.text : "#CBD5E1" }}>
                        {svc.waitingCount}
                      </span>
                      <span style={{ fontSize: 11, color: color.text, opacity: 0.6 }}>waiting</span>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
