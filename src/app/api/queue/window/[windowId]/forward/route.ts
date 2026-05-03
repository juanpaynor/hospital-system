import { forwardToService } from "@/lib/queue";

type RouteContext = { params: Promise<{ windowId: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { windowId } = await context.params;
    const id = parseInt(windowId, 10);
    const body = (await request.json()) as { serviceIds?: string[] };

    if (!body.serviceIds?.length) {
      return Response.json({ error: "serviceIds is required" }, { status: 400 });
    }

    const result = await forwardToService(id, body.serviceIds);
    if ("error" in result) {
      return Response.json({ ok: false, message: result.error }, { status: 400 });
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to forward patient" }, { status: 500 });
  }
}
