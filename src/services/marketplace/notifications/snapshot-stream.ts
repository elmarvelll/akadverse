import { subscribe } from "./sse-broadcaster";
import type { NotificationDto } from "./notification.service";

export interface NotificationSnapshot { notifications: NotificationDto[]; unreadCount: number; asOf?: string }
export interface SnapshotStreamOptions {
  userId: string;
  load: () => Promise<NotificationSnapshot>;
  authorize?: () => Promise<boolean>;
  pollMs?: number;
  heartbeatMs?: number;
  lifetimeMs?: number;
  legacyNotifications?: boolean;
}

/** Bounded PostgreSQL snapshots recover offline events, late commits and read
 * changes across instances/tabs. The broadcaster only requests a fresh snapshot;
 * it never authorizes or delivers an unverified payload. No database connection
 * is reserved for the lifetime of the HTTP stream. */
export function snapshotStreamResponse(request: Request, options: SnapshotStreamOptions): Response {
  const encoder = new TextEncoder();
  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      let running = false;
      let again = false;
      let lastPayload = "";
      const delivered = new Set<string>();
      let wake: ReturnType<typeof setTimeout> | undefined;
      const send = (event: string, payload: string) => {
        if (!closed) controller.enqueue(encoder.encode(`event: ${event}\ndata: ${payload}\n\n`));
      };
      const synchronize = async () => {
        if (closed) return;
        if (running) { again = true; return; }
        running = true;
        try {
          if (options.authorize && !await options.authorize()) {
            send("unauthorized", "{}");
            stop();
            return;
          }
          const snapshot = await options.load();
          if (closed) return;
          const content = JSON.stringify({ notifications: snapshot.notifications, unreadCount: snapshot.unreadCount });
          if (content !== lastPayload) {
            send("snapshot", JSON.stringify(snapshot));
            lastPayload = content;
            // Preserve the existing public marketplace SSE event contract.
            // Updated consumers use the authoritative snapshot above.
            if (options.legacyNotifications) for (const notification of snapshot.notifications) {
              if (delivered.has(notification.id)) continue;
              send("notification", JSON.stringify(notification));
              delivered.add(notification.id);
              if (delivered.size > 500) delivered.delete(delivered.values().next().value!);
            }
          }
        } catch {
          // No payloads or database details in logs or on the wire. Keep the
          // last successful state; the next tick retries without overlapping.
          send("sync-error", "{}");
        } finally {
          running = false;
          if (again && !closed) { again = false; schedule(); }
        }
      };
      const schedule = () => {
        if (closed || wake) return;
        wake = setTimeout(() => { wake = undefined; void synchronize(); }, 250);
      };
      const unsubscribe = subscribe(options.userId, { send: schedule });
      const poll = setInterval(() => { if (!running) void synchronize(); }, options.pollMs ?? 30000);
      const heartbeat = setInterval(() => {
        if (!closed) controller.enqueue(encoder.encode(": heartbeat\n\n"));
      }, options.heartbeatMs ?? 20000);
      // Reconnect under the platform's function lifetime and reauthenticate.
      const lifetime = setTimeout(() => stop(), options.lifetimeMs ?? 240000);
      stop = () => {
        if (closed) return;
        closed = true;
        clearInterval(poll);
        clearInterval(heartbeat);
        clearTimeout(lifetime);
        clearTimeout(wake);
        unsubscribe();
        request.signal.removeEventListener("abort", stop);
        try { controller.close(); } catch { /* Client already cancelled. */ }
      };
      request.signal.addEventListener("abort", stop, { once: true });
      if (request.signal.aborted) stop();
      else void synchronize();
    },
    cancel() { stop(); },
  });
  return new Response(stream, { headers: {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-store, no-transform",
    "X-Accel-Buffering": "no",
  } });
}
