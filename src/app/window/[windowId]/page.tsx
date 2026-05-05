import { getQueueSnapshot } from "@/lib/queue-store";
import WindowControlClient from "./window-control-client";

export const dynamic = "force-dynamic";

export default async function WindowControlPage({
  params,
}: {
  params: Promise<{ windowId: string }>;
}) {
  const { windowId } = await params;
  const status = getQueueSnapshot();
  const windowInfo =
    status.windows.find((item) => item.id === windowId) ??
    ({
      id: windowId,
      name: `Window ${windowId}`,
      active: true,
      currentTicket: null,
      updatedAt: new Date().toISOString(),
    } as const);

  return (
    <WindowControlClient
      windowId={windowId}
      windowInfo={windowInfo}
      waiting={status.waiting}
    />
  );
}
