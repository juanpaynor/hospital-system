import { issueTicket } from "@/lib/queue";

export async function POST() {
  try {
    const result = await issueTicket();
    if ("error" in result) {
      return Response.json({ error: result.error }, { status: 400 });
    }
    return Response.json({ ticket: result.ticket });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to issue ticket" }, { status: 500 });
  }
}
