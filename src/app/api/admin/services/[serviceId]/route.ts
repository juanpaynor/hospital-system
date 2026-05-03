import { deleteService, updateService } from "@/lib/queue";

type RouteContext = { params: Promise<{ serviceId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { serviceId } = await context.params;
    const body = (await request.json()) as {
      name?: string;
      prefix?: string;
      active?: boolean;
    };
    const service = await updateService(serviceId, body);
    return Response.json({ service });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to update service" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { serviceId } = await context.params;
    await deleteService(serviceId);
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to delete service" }, { status: 500 });
  }
}
