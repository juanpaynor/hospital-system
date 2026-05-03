import { resetQueues } from "@/lib/queue";

export async function POST() {
  try {
    await resetQueues();
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to reset queues" }, { status: 500 });
  }
}
