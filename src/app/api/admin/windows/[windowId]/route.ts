import { deleteWindow, updateWindow } from "@/lib/queue";

type RouteContext = { params: Promise<{ windowId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { windowId } = await context.params;
    const id = parseInt(windowId, 10);
    const body = (await request.json()) as {
      name?: string;
      serviceId?: string | null;
      active?: boolean;
      windowType?: "cashier" | "service";
    };
    const win = await updateWindow(id, body);
    return Response.json({ window: win });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to update window" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { windowId } = await context.params;
    const id = parseInt(windowId, 10);
    await deleteWindow(id);
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to delete window" }, { status: 500 });
  }
}
