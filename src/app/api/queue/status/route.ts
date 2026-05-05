import { NextResponse } from "next/server";
import { getQueueSnapshot } from "@/lib/queue-store";

export async function GET() {
  return NextResponse.json({
    ok: true,
    ...getQueueSnapshot(),
  });
}
