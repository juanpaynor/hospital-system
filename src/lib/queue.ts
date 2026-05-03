import { supabase } from "./supabase";

// ── Types ─────────────────────────────────────────────────────────────────────

export type ServiceType = {
  id: string;
  name: string;
  prefix: string;
  colorIndex: number;
  active: boolean;
  createdAt: string;
  waitingCount?: number;
};

export type QueueTicket = {
  id: number;
  code: string;
  serviceId: string | null;
  serviceName: string | null;
  stage: "cashier" | "service";
  createdAt: string;
};

export type QueueWindow = {
  id: number;
  name: string;
  windowType: "cashier" | "service";
  serviceId: string | null;
  active: boolean;
  currentTicket: QueueTicket | null;
  updatedAt: string;
};

export type RecentCall = {
  id: number;
  ticket: QueueTicket;
  windowId: number;
  windowName: string;
  calledAt: string;
};

export const SERVICE_COLORS = [
  { bg: "#DBEAFE", text: "#1E40AF", border: "#BFDBFE", darkText: "#93C5FD" },
  { bg: "#D1FAE5", text: "#065F46", border: "#A7F3D0", darkText: "#6EE7B7" },
  { bg: "#EDE9FE", text: "#5B21B6", border: "#DDD6FE", darkText: "#C4B5FD" },
  { bg: "#FEF3C7", text: "#78350F", border: "#FDE68A", darkText: "#FCD34D" },
  { bg: "#FCE7F3", text: "#831843", border: "#FBCFE8", darkText: "#F9A8D4" },
  { bg: "#CFFAFE", text: "#155E75", border: "#A5F3FC", darkText: "#67E8F9" },
  { bg: "#FFEDD5", text: "#7C2D12", border: "#FED7AA", darkText: "#FDBA74" },
  { bg: "#CCFBF1", text: "#134E4A", border: "#99F6E4", darkText: "#5EEAD4" },
];

// ── Transforms ────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toService(row: any): ServiceType {
  return {
    id: row.id,
    name: row.name,
    prefix: row.prefix,
    colorIndex: row.color_index,
    active: row.active,
    createdAt: row.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toTicket(row: any): QueueTicket {
  return {
    id: row.id,
    code: row.code,
    serviceId: row.service_id ?? null,
    serviceName: row.service_name ?? null,
    stage: row.stage ?? "cashier",
    createdAt: row.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toWindow(row: any): QueueWindow {
  return {
    id: row.id,
    name: row.name,
    windowType: row.window_type ?? "service",
    serviceId: row.service_id ?? null,
    active: row.active,
    currentTicket: row.current_ticket ?? null,
    updatedAt: row.updated_at,
  };
}

// ── Prefix suggestion ─────────────────────────────────────────────────────────

function suggestPrefix(name: string, taken: Set<string>): string {
  const words = name.trim().split(/\s+/);
  const candidates = [
    words.map((w) => w[0]).join("").toUpperCase(),
    words[0][0].toUpperCase(),
    words[0].slice(0, 2).toUpperCase(),
    words[0].slice(0, 3).toUpperCase(),
  ];
  for (const c of candidates) {
    if (c && !taken.has(c)) return c;
  }
  let i = 2;
  const base = words[0][0].toUpperCase();
  while (taken.has(base + i)) i++;
  return base + i;
}

// ── Services ──────────────────────────────────────────────────────────────────

export async function listServices(): Promise<ServiceType[]> {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("created_at");
  if (error) throw error;
  return (data ?? []).map(toService);
}

export async function addService(name: string, customPrefix?: string): Promise<ServiceType> {
  const existing = await listServices();
  const taken = new Set(existing.map((s) => s.prefix));
  const prefix = customPrefix?.toUpperCase().trim() || suggestPrefix(name, taken);
  const colorIndex = existing.length % SERVICE_COLORS.length;

  const baseId = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  let id = baseId;
  let n = 2;
  while (existing.some((s) => s.id === id)) id = `${baseId}-${n++}`;

  const { data, error } = await supabase
    .from("services")
    .insert({ id, name, prefix, color_index: colorIndex, active: true, next_number: 1 })
    .select()
    .single();
  if (error) throw error;
  return toService(data);
}

export async function updateService(
  id: string,
  updates: Partial<Pick<ServiceType, "name" | "prefix" | "active">>
): Promise<ServiceType> {
  const dbUpdates: Record<string, unknown> = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.prefix !== undefined) dbUpdates.prefix = updates.prefix.toUpperCase().trim();
  if (updates.active !== undefined) dbUpdates.active = updates.active;
  const { data, error } = await supabase
    .from("services")
    .update(dbUpdates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return toService(data);
}

export async function deleteService(id: string): Promise<void> {
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw error;
}

// ── Windows ───────────────────────────────────────────────────────────────────

export async function listWindows(): Promise<QueueWindow[]> {
  const { data, error } = await supabase.from("windows").select("*").order("id");
  if (error) throw error;
  return (data ?? []).map(toWindow);
}

export async function addWindow(
  name?: string,
  windowType: "cashier" | "service" = "service"
): Promise<QueueWindow> {
  const { data: inserted, error } = await supabase
    .from("windows")
    .insert({ name: name ?? "New Window", window_type: windowType, service_id: null, active: true, current_ticket: null })
    .select()
    .single();
  if (error) throw error;

  if (!name) {
    const { data: renamed, error: renameErr } = await supabase
      .from("windows")
      .update({ name: `Window ${inserted.id}` })
      .eq("id", inserted.id)
      .select()
      .single();
    if (renameErr) throw renameErr;
    return toWindow(renamed);
  }
  return toWindow(inserted);
}

export async function updateWindow(
  id: number,
  updates: Partial<{ name: string; serviceId: string | null; active: boolean; windowType: "cashier" | "service" }>
): Promise<QueueWindow> {
  const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if ("serviceId" in updates) dbUpdates.service_id = updates.serviceId;
  if (updates.active !== undefined) dbUpdates.active = updates.active;
  if (updates.windowType !== undefined) dbUpdates.window_type = updates.windowType;
  const { data, error } = await supabase
    .from("windows")
    .update(dbUpdates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return toWindow(data);
}

export async function deleteWindow(id: number): Promise<void> {
  const { error } = await supabase.from("windows").delete().eq("id", id);
  if (error) throw error;
}

// ── Queue operations ──────────────────────────────────────────────────────────

// Patient taps kiosk — gets a plain sequential number, no service selected yet
export async function issueTicket(): Promise<{ ticket: QueueTicket } | { error: string }> {
  const { data: counter, error: rpcErr } = await supabase.rpc("increment_ticket_counter");
  if (rpcErr) throw rpcErr;

  const code = String(counter as number).padStart(3, "0");

  const { data: row, error } = await supabase
    .from("queue_tickets")
    .insert({ code, stage: "cashier", service_id: null, service_name: null })
    .select()
    .single();
  if (error) throw error;

  return { ticket: toTicket(row) };
}

// Cashier forwards current patient to one or more service queues simultaneously
export async function forwardToService(
  windowId: number,
  serviceIds: string[]
): Promise<{ ok: true } | { error: string }> {
  if (!serviceIds.length) return { error: "At least one service must be selected" };

  const { data: winRow } = await supabase.from("windows").select("*").eq("id", windowId).single();
  if (!winRow) return { error: "Window not found" };
  const win = toWindow(winRow);

  if (!win.currentTicket) return { error: "No patient is currently being served" };
  if (win.windowType !== "cashier") return { error: "Only cashier windows can forward patients" };

  const { data: svcRows } = await supabase
    .from("services")
    .select("id, name, active")
    .in("id", serviceIds);

  for (const id of serviceIds) {
    const svc = svcRows?.find((s) => s.id === id);
    if (!svc) return { error: `Service not found: ${id}` };
    if (!svc.active) return { error: `Service is not active: ${svc.name}` };
  }

  // Batch-insert one ticket row per service, preserving original created_at for correct ordering
  const rows = (svcRows ?? []).map((svc) => ({
    code: win.currentTicket!.code,
    stage: "service" as const,
    service_id: svc.id,
    service_name: svc.name,
    created_at: win.currentTicket!.createdAt,
  }));

  const { error: insertErr } = await supabase.from("queue_tickets").insert(rows);
  if (insertErr) throw insertErr;

  // Clear the cashier window's current ticket so they can call the next patient
  const { error: clearErr } = await supabase
    .from("windows")
    .update({ current_ticket: null, updated_at: new Date().toISOString() })
    .eq("id", windowId);
  if (clearErr) throw clearErr;

  return { ok: true };
}

// Window calls the next patient from its queue (cashier pulls from cashier stage, service from service stage)
export async function callNext(
  windowId: number
): Promise<
  | { ticket: QueueTicket | null; window: QueueWindow }
  | { error: string; window?: QueueWindow }
> {
  const { data: winRow, error: winErr } = await supabase
    .from("windows")
    .select("*")
    .eq("id", windowId)
    .single();
  if (winErr || !winRow) return { error: "Window not found" };
  const win = toWindow(winRow);

  if (!win.active) return { error: "Window is offline", window: win };

  // Build query based on window type
  let ticketQuery = supabase.from("queue_tickets").select("*").order("created_at").limit(1);
  if (win.windowType === "cashier") {
    ticketQuery = ticketQuery.eq("stage", "cashier");
  } else {
    if (!win.serviceId) return { error: "No service assigned to this window", window: win };
    ticketQuery = ticketQuery.eq("stage", "service").eq("service_id", win.serviceId);
  }

  const { data: ticketRows, error: ticketErr } = await ticketQuery;
  if (ticketErr) throw ticketErr;

  const ticketRow = ticketRows?.[0] ?? null;
  let ticket: QueueTicket | null = null;

  if (ticketRow) {
    await supabase.from("queue_tickets").delete().eq("id", ticketRow.id);
    ticket = toTicket(ticketRow);

    // Log recent call (used by monitor for announcements)
    await supabase.from("recent_calls").insert({
      ticket,
      window_id: windowId,
      window_name: win.name,
    });

    // Keep only last 10 recent calls
    const { data: oldCalls } = await supabase
      .from("recent_calls")
      .select("id")
      .order("called_at", { ascending: false })
      .range(10, 9999);
    if (oldCalls?.length) {
      await supabase.from("recent_calls").delete().in("id", oldCalls.map((r) => r.id));
    }
  }

  const { data: updatedWin, error: updateErr } = await supabase
    .from("windows")
    .update({ current_ticket: ticket, updated_at: new Date().toISOString() })
    .eq("id", windowId)
    .select()
    .single();
  if (updateErr) throw updateErr;

  return { ticket, window: toWindow(updatedWin) };
}

export async function toggleWindow(windowId: number, active?: boolean): Promise<QueueWindow | null> {
  const { data: current } = await supabase.from("windows").select("active").eq("id", windowId).single();
  if (!current) return null;
  const newActive = active ?? !current.active;
  const { data, error } = await supabase
    .from("windows")
    .update({ active: newActive, updated_at: new Date().toISOString() })
    .eq("id", windowId)
    .select()
    .single();
  if (error) throw error;
  return toWindow(data);
}

export async function resetQueues(): Promise<void> {
  await supabase.from("queue_tickets").delete().gte("id", 0);
  await supabase.from("recent_calls").delete().gte("id", 0);
  await supabase.from("windows").update({ current_ticket: null, updated_at: new Date().toISOString() }).gte("id", 0);
  await supabase.from("app_settings").update({ value: 0 }).eq("key", "ticket_counter");
}

// ── Snapshot ──────────────────────────────────────────────────────────────────

export async function getQueueSnapshot() {
  const [servicesResult, windowsResult, recentCallsResult, ticketsResult] = await Promise.all([
    supabase.from("services").select("*").order("created_at"),
    supabase.from("windows").select("*").order("id"),
    supabase.from("recent_calls").select("*").order("called_at", { ascending: false }).limit(10),
    supabase.from("queue_tickets").select("service_id, stage"),
  ]);

  const cashierWaiting = (ticketsResult.data ?? []).filter((r) => r.stage === "cashier").length;

  const serviceWaitingCounts: Record<string, number> = {};
  for (const row of ticketsResult.data ?? []) {
    if (row.stage === "service" && row.service_id) {
      serviceWaitingCounts[row.service_id] = (serviceWaitingCounts[row.service_id] ?? 0) + 1;
    }
  }

  const services = (servicesResult.data ?? []).map((row) => ({
    ...toService(row),
    waitingCount: serviceWaitingCounts[row.id] ?? 0,
  }));

  const windows = (windowsResult.data ?? []).map(toWindow);

  const recentCalls: RecentCall[] = (recentCallsResult.data ?? []).map((row) => ({
    id: row.id,
    ticket: row.ticket as QueueTicket,
    windowId: row.window_id,
    windowName: row.window_name,
    calledAt: row.called_at,
  }));

  return {
    services,
    windows,
    recentCalls,
    cashierWaiting,
    totalWaiting: cashierWaiting + Object.values(serviceWaitingCounts).reduce((s, c) => s + c, 0),
  };
}
