import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-12">
      <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
          Diagnostic Center Queueing System
        </h1>
        <p className="mt-3 text-zinc-600">
          Issue printable queue tickets, show live monitor status, and let each
          service window call the next patient.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300"
          href="/kiosk"
        >
          <h2 className="text-xl font-semibold text-zinc-900">Ticket Kiosk</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Customers tap once to receive a queue number and print it.
          </p>
        </Link>

        <Link
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300"
          href="/monitor"
        >
          <h2 className="text-xl font-semibold text-zinc-900">Queue Monitor</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Display active windows, current numbers being served, and waiting
            list.
          </p>
        </Link>

        <Link
          className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:border-zinc-300"
          href="/window/1"
        >
          <h2 className="text-xl font-semibold text-zinc-900">Window Control</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Toggle a window online/offline and call next queue ticket.
          </p>
        </Link>
      </section>
    </main>
  );
}
