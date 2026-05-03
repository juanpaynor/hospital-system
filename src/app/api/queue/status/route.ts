import { getQueueSnapshot } from "@/lib/queue";

export async function GET() {
  try {
    const snapshot = await getQueueSnapshot();
    return Response.json(snapshot);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to fetch queue status" }, { status: 500 });
  }
}
