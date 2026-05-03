import { addWindow, listWindows } from "@/lib/queue";

export async function GET() {
  try {
    const windows = await listWindows();
    return Response.json({ windows });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to list windows" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      name?: string;
      windowType?: "cashier" | "service";
    } | null;
    const win = await addWindow(
      body?.name?.trim() || undefined,
      body?.windowType ?? "service"
    );
    return Response.json({ window: win }, { status: 201 });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to add window" }, { status: 500 });
  }
}
