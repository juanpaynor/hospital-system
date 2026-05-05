import { NextResponse } from "next/server";
import { callNext, toggleWindow } from "@/lib/queue-store";

type RouteContext = {
  params: Promise<{
    windowId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const { windowId } = await context.params;
  const body = (await request.json().catch(() => null)) as
    | { active?: boolean }
    | null;

  const windowState = toggleWindow(windowId, body?.active);

  return NextResponse.json({
    ok: true,
    window: windowState,
  });
}

export async function POST(_request: Request, context: RouteContext) {
  const { windowId } = await context.params;
  const result = callNext(windowId);

  if ("error" in result) {
    return NextResponse.json(
      {
        ok: false,
        message: result.error,
        window: result.window,
      },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    ticket: result.ticket,
    window: result.window,
  });
}
