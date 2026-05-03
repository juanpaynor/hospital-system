import { callNext, toggleWindow, updateWindow } from "@/lib/queue";

type RouteContext = { params: Promise<{ windowId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { windowId } = await context.params;
    const id = parseInt(windowId, 10);
    const body = (await request.json().catch(() => null)) as {
      active?: boolean;
      serviceId?: string | null;
      windowType?: "cashier" | "service";
    } | null;

    if (body && ("serviceId" in body || "windowType" in body)) {
      const win = await updateWindow(id, {
        ...(("serviceId" in body) && { serviceId: body.serviceId ?? null }),
        ...(body.windowType && { windowType: body.windowType }),
      });
      return Response.json({ window: win });
    }

    const win = await toggleWindow(id, body?.active);
    return Response.json({ window: win });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to update window" }, { status: 500 });
  }
}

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
