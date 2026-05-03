import { addService, listServices } from "@/lib/queue";

export async function GET() {
  try {
    const services = await listServices();
    return Response.json({ services });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to list services" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: string; prefix?: string };
    if (!body.name?.trim()) {
      return Response.json({ error: "name is required" }, { status: 400 });
    }
    const service = await addService(body.name.trim(), body.prefix?.trim() || undefined);
    return Response.json({ service }, { status: 201 });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to add service" }, { status: 500 });
  }
}
