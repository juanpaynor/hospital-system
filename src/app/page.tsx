import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <style>{`
        .home-card:hover { background: #F8FAFF; border-color: #93C5FD; }
        .home-card-admin:hover { background: #F8FAFF; border-color: #6EE7B7; }
      `}</style>
      <div style={{ minHeight: "100vh", background: "#F0F4FF", display: "flex", flexDirection: "column", fontFamily: "system-ui, sans-serif" }}>

        {/* Header */}
        <div style={{ padding: "48px 40px 0", maxWidth: 900, margin: "0 auto", width: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 16 }}>
            <Image
              src="/logo-transparent.png"
              alt="Diagnostic Center"
              width={500}
              height={180}
              style={{ objectFit: "contain", width: "auto", maxWidth: 500, height: "auto", maxHeight: 180 }}
              priority
            />
            <p style={{ fontSize: 16, color: "#64748B", margin: "8px 0 0" }}>Queue Management System</p>
          </div>
        </div>

        {/* Cards */}
        <div style={{ maxWidth: 900, margin: "40px auto 0", width: "100%", padding: "0 40px 48px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

          {/* Kiosk */}
          <Link href="/kiosk" style={{ textDecoration: "none" }}>
            <div className="home-card" style={{ background: "white", borderRadius: 20, padding: 28, border: "1.5px solid #E2E8F0", transition: "background 0.15s, border-color 0.15s", cursor: "pointer" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🎫</div>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.15em", margin: "0 0 6px" }}>Patient</p>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0F172A", margin: "0 0 8px" }}>Ticket Kiosk</h2>
              <p style={{ fontSize: 14, color: "#64748B", margin: 0, lineHeight: 1.6 }}>
                Patients tap to receive a queue number and print their ticket.
              </p>
            </div>
          </Link>

          {/* Monitor */}
          <Link href="/monitor" style={{ textDecoration: "none" }}>
            <div className="home-card" style={{ background: "white", borderRadius: 20, padding: 28, border: "1.5px solid #E2E8F0", transition: "background 0.15s, border-color 0.15s", cursor: "pointer" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>📺</div>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.15em", margin: "0 0 6px" }}>TV Display</p>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0F172A", margin: "0 0 8px" }}>Queue Monitor</h2>
              <p style={{ fontSize: 14, color: "#64748B", margin: 0, lineHeight: 1.6 }}>
                Live display showing which numbers are being served at each window.
              </p>
            </div>
          </Link>

          {/* Windows */}
          <Link href="/window" style={{ textDecoration: "none" }}>
            <div className="home-card" style={{ background: "white", borderRadius: 20, padding: 28, border: "1.5px solid #E2E8F0", transition: "background 0.15s, border-color 0.15s", cursor: "pointer" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🏥</div>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.15em", margin: "0 0 6px" }}>Staff</p>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0F172A", margin: "0 0 8px" }}>Window Control</h2>
              <p style={{ fontSize: 14, color: "#64748B", margin: 0, lineHeight: 1.6 }}>
                Cashiers and service staff call the next patient from their window.
              </p>
            </div>
          </Link>

          {/* Admin */}
          <Link href="/admin" style={{ textDecoration: "none" }}>
            <div className="home-card-admin" style={{ background: "white", borderRadius: 20, padding: 28, border: "1.5px solid #E2E8F0", transition: "background 0.15s, border-color 0.15s", cursor: "pointer" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>⚙️</div>
              <p style={{ fontSize: 11, fontWeight: 700, color: "#10B981", textTransform: "uppercase", letterSpacing: "0.15em", margin: "0 0 6px" }}>Administration</p>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0F172A", margin: "0 0 8px" }}>Admin Panel</h2>
              <p style={{ fontSize: 14, color: "#64748B", margin: 0, lineHeight: 1.6 }}>
                Configure services, windows, printer setup, and reset daily queues.
              </p>
            </div>
          </Link>

        </div>
      </div>
    </>
  );
}
