import { NextResponse } from "next/server";
import { getQueueSnapshot, issueTicket } from "@/lib/queue-store";

export async function POST() {
  const ticket = issueTicket();
  const snapshot = getQueueSnapshot();

  return NextResponse.json({
    ok: true,
    ticket,
    counters: snapshot.counters,
  });
}
