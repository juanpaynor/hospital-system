import { callNext, updateWindow } from "@/lib/queue";

type RouteContext = { params: Promise<{ windowId: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { windowId } = await context.params;
    const id = parseInt(windowId, 10);
    const result = await callNext(id);
    if ("error" in result) {
      return Response.json({ ok: false, message: result.error, window: result.window }, { status: 400 });
    }
    return Response.json({ ok: true, ticket: result.ticket, window: result.window });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to call next" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { windowId } = await context.params;
    const id = parseInt(windowId, 10);
    const body = (await request.json()) as { active?: boolean; serviceId?: string | null; windowType?: "cashier" | "service" };
    const win = await updateWindow(id, body);
    return Response.json({ window: win });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to update window" }, { status: 500 });
  }
}
