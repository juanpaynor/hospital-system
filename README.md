# Diagnostic Center Queueing System

A Next.js app for managing patient queues in a diagnostic center.

## Features

- Issue queue tickets from a kiosk and print immediately.
- Show a live queue monitor for waiting and currently served tickets.
- Let each office/window toggle online/offline and call the next ticket.

## Routes

- `/` Dashboard links
- `/kiosk` Ticket issuing + print view
- `/monitor` Live queue monitor
- `/window/1` Window control (replace `1` with any window number)

## API Endpoints

- `POST /api/queue/ticket` Issue a new ticket
- `GET /api/queue/status` Read current queue status
- `PATCH /api/queue/window/:windowId` Toggle window online/offline
- `POST /api/queue/window/:windowId` Call next waiting ticket

## Run

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Notes

- Queue state is stored in-memory in `src/lib/queue-store.ts`.
- Restarting the app resets all queue data.
