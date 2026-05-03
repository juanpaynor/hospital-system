export type QueueTicket = {
  id: number;
  code: string;
  createdAt: string;
};

export type QueueWindow = {
  id: string;
  name: string;
  active: boolean;
  currentTicket: QueueTicket | null;
  updatedAt: string;
};

type QueueState = {
  nextTicketNumber: number;
  waiting: QueueTicket[];
  windows: Record<string, QueueWindow>;
  lastIssued: QueueTicket | null;
};

const DEFAULT_WINDOWS = ["1", "2", "3"];

function nowIso() {
  return new Date().toISOString();
}

function formatTicket(number: number) {
  return `A${String(number).padStart(3, "0")}`;
}

function createDefaultState(): QueueState {
  const windows: Record<string, QueueWindow> = {};

  for (const windowId of DEFAULT_WINDOWS) {
    windows[windowId] = {
      id: windowId,
      name: `Window ${windowId}`,
      active: true,
      currentTicket: null,
      updatedAt: nowIso(),
    };
  }

  return {
    nextTicketNumber: 1,
    waiting: [],
    windows,
    lastIssued: null,
  };
}

function getStore(): QueueState {
  const globalStore = globalThis as typeof globalThis & {
    __queueStore?: QueueState;
  };

  if (!globalStore.__queueStore) {
    globalStore.__queueStore = createDefaultState();
  }

  return globalStore.__queueStore;
}

function ensureWindow(windowId: string): QueueWindow {
  const store = getStore();
  if (!store.windows[windowId]) {
    store.windows[windowId] = {
      id: windowId,
      name: `Window ${windowId}`,
      active: true,
      currentTicket: null,
      updatedAt: nowIso(),
    };
  }

  return store.windows[windowId];
}

export function issueTicket() {
  const store = getStore();

  const ticket: QueueTicket = {
    id: store.nextTicketNumber,
    code: formatTicket(store.nextTicketNumber),
    createdAt: nowIso(),
  };

  store.nextTicketNumber += 1;
  store.waiting.push(ticket);
  store.lastIssued = ticket;

  return ticket;
}

export function toggleWindow(windowId: string, active?: boolean) {
  const windowState = ensureWindow(windowId);
  windowState.active = active ?? !windowState.active;
  windowState.updatedAt = nowIso();
  return windowState;
}

export function callNext(windowId: string) {
  const store = getStore();
  const windowState = ensureWindow(windowId);

  if (!windowState.active) {
    return {
      error: "Window is offline",
      window: windowState,
    };
  }

  const nextTicket = store.waiting.shift() ?? null;
  windowState.currentTicket = nextTicket;
  windowState.updatedAt = nowIso();

  return {
    ticket: nextTicket,
    window: windowState,
  };
}

export function getQueueSnapshot() {
  const store = getStore();

  return {
    waiting: store.waiting,
    windows: Object.values(store.windows).sort((a, b) =>
      a.id.localeCompare(b.id, undefined, { numeric: true })
    ),
    lastIssued: store.lastIssued,
    counters: {
      waitingCount: store.waiting.length,
      activeWindows: Object.values(store.windows).filter((win) => win.active)
        .length,
      nextTicketPreview: formatTicket(store.nextTicketNumber),
    },
  };
}
