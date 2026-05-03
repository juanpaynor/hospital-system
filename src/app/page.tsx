import Link from "next/link";

const cards = [
  {
    href: "/admin",
    label: "Administration",
    desc: "Configure services, windows, and reset queues at the start of each day.",
    icon: "⚙️",
    accentLight: "#DBEAFE",
  },
  {
    href: "/kiosk",
    label: "Patient Kiosk",
    desc: "Patients select their service and receive a printed queue ticket.",
    icon: "🎫",
    accentLight: "#D1FAE5",
  },
  {
    href: "/monitor",
    label: "Queue Monitor",
    desc: "Full-screen display for the waiting room showing who is being served.",
    icon: "📺",
    accentLight: "#EDE9FE",
  },
  {
    href: "/window",
    label: "Window Panel",
    desc: "Staff panel to call the next patient and toggle window availability.",
    icon: "🖥️",
    accentLight: "#FEF3C7",
  },
];

export default function HomePage() {
  return (
    <>
      <style>{`
        .home-card {
          background: white;
          border-radius: 20px;
          padding: 28px 24px;
          border: 1.5px solid #E2E8F0;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
          transition: box-shadow 0.15s, border-color 0.15s, transform 0.1s;
          height: 100%;
        }
        .home-card:hover {
          box-shadow: 0 6px 24px rgba(30,58,138,0.12);
          border-color: #93C5FD;
          transform: translateY(-2px);
        }
      `}</style>
      <div style={{ minHeight: "100vh", background: "#F0F4FF", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
        <div style={{ maxWidth: 840, width: "100%" }}>
          <p style={{ textAlign: "center", fontSize: 13, fontWeight: 700, color: "#3B82F6", textTransform: "uppercase", letterSpacing: "0.2em", margin: "0 0 12px" }}>
            Hospital Diagnostic Center
          </p>
          <h1 style={{ textAlign: "center", fontSize: 36, fontWeight: 800, color: "#0F172A", margin: "0 0 8px", letterSpacing: "-0.02em" }}>
            Queue Management System
          </h1>
          <p style={{ textAlign: "center", fontSize: 16, color: "#64748B", margin: "0 0 48px" }}>
            Issue tickets, display live queue status, and manage service windows.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 20 }}>
            {cards.map((card) => (
              <Link key={card.href} href={card.href} style={{ textDecoration: "none" }}>
                <div className="home-card">
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: card.accentLight,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 22,
                      marginBottom: 16,
                    }}
                  >
                    {card.icon}
                  </div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: "#0F172A", margin: "0 0 8px" }}>
                    {card.label}
                  </h2>
                  <p style={{ fontSize: 14, color: "#64748B", margin: 0, lineHeight: 1.6 }}>
                    {card.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
