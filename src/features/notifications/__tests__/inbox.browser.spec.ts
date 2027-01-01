import { it } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { chromium } from "@playwright/test";

// Explicit browser check, independent of a running app or institutional data:
// node --import tsx --test src/features/notifications/__tests__/inbox.browser.spec.ts
it("keeps one connection, deduplicates snapshots, persists reads before navigation and cleans up", async () => {
  const bundle = await build({
    stdin: { resolveDir: process.cwd(), loader: "tsx", contents: `
      import React from 'react';
      import { createRoot } from 'react-dom/client';
      import Bell from './src/features/notifications/DapuNotificationBell';
      import { NotificationProvider } from './src/features/marketplace/shared/components/NotificationProvider';
      import MarketplaceBell from './src/features/marketplace/shared/components/NotificationDropdown';
      import AdminBell from './src/features/admin/components/AdminNotificationBell';
      const root = createRoot(document.getElementById('root'));
      window.renderBell = (identity = 'user:school:dapu') => root.render(<Bell key={identity} identity={identity}/>);
      window.unmountBell = () => root.unmount();
      window.renderMarketplace = () => root.render(<NotificationProvider><MarketplaceBell/></NotificationProvider>);
      window.renderAdmin = () => root.render(<AdminBell/>);
      window.renderBell();
    ` },
    bundle: true, write: false, format: "iife", platform: "browser", jsx: "automatic",
    plugins: [{ name: "test-navigation", setup(build) {
      build.onResolve({ filter: /^next\/navigation$/ }, () => ({ path: "navigation", namespace: "test" }));
      build.onLoad({ filter: /.*/, namespace: "test" }, () => ({ contents: "export const useRouter = () => ({ push: value => window.destinations.push(value) });", loader: "js" }));
    } }],
  });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    await page.route("http://notifications.test/**", route => route.fulfill({ contentType: "text/html", body: '<div id="root"></div>' }));
    await page.goto("http://notifications.test");
    await page.addScriptTag({ content: "window.__name = value => value;" });
    await page.evaluate(() => {
      const w = window as unknown as Record<string, unknown>;
      w.sources = []; w.destinations = []; w.posts = 0; w.failRead = false;
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => true });
      class FakeSource extends EventTarget {
        closed = false;
        constructor(public url: string) { super(); (w.sources as FakeSource[]).push(this); }
        close() { this.closed = true; }
      }
      w.EventSource = FakeSource;
      w.emit = (value: unknown) => (w.sources as FakeSource[]).filter(s => !s.closed).at(-1)?.dispatchEvent(new MessageEvent("snapshot", { data: JSON.stringify(value) }));
      w.fetch = async (_url: string, options?: { method?: string }) => {
        if (options?.method === "POST") w.posts = Number(w.posts) + 1;
        return { ok: !w.failRead, status: w.failRead ? 500 : 200, json: async () => w.readSnapshot };
      };
    });
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const evaluate = (code: string) => page.evaluate(code);
    await page.waitForFunction("window.sources.length === 1");
    const notification = { id: "one", scope: "ELEARNING", type: "DAPU_APPLICATION_REVIEW", title: "Registration extension request", message: "Engineering request", read: false, link: "/dapu/e-learning/applications-approvals?request=one", createdAt: "2026-12-29T00:00:00Z", orderId: null, businessId: null };
    const value = { notifications: [notification], unreadCount: 1, asOf: "2026-12-29T00:00:00.000001Z" };
    await page.evaluate(value => { (window as unknown as { emit: (v: unknown) => void }).emit(value); }, value);
    await page.getByRole("button", { name: "Notifications, 1 unread", exact: true }).click();
    await page.getByText("Registration extension request").waitFor();
    await page.evaluate(value => { const w = window as unknown as { emit: (v: unknown) => void; readSnapshot: unknown }; w.emit(value); w.emit(value); w.readSnapshot = { notifications: value.notifications.map(n => ({ ...n, read: true })), unreadCount: 0, asOf: "2026-12-29T00:00:00.000002Z" }; }, value);
    assert.equal(await page.getByText("Registration extension request").count(), 1);
    await evaluate("window.renderBell()");
    assert.equal(await evaluate("window.sources.length"), 1, "navigation-like rerender keeps the feed");
    await evaluate("window.failRead = true");
    await page.getByRole("button", { name: /Registration extension request/ }).click();
    await page.getByRole("alert").waitFor();
    assert.deepEqual(await evaluate("window.destinations"), []);
    await evaluate("window.failRead = false");
    await page.getByRole("button", { name: /Registration extension request/ }).click();
    await page.waitForFunction("window.destinations.length === 1");
    assert.equal(await evaluate("window.destinations[0]"), notification.link);
    await page.getByRole("button", { name: "Notifications", exact: true }).waitFor();
    await page.evaluate(value => { (window as unknown as { emit: (v: unknown) => void }).emit(value); }, value);
    await page.getByRole("button", { name: "Notifications", exact: true }).waitFor();
    await evaluate("Object.defineProperty(document, 'hidden', { configurable:true, value:true }); document.dispatchEvent(new Event('visibilitychange'))");
    assert.equal(await evaluate("window.sources.filter(s => !s.closed).length"), 0);
    await evaluate("Object.defineProperty(document, 'hidden', { configurable:true, value:false }); document.dispatchEvent(new Event('visibilitychange'))");
    await page.waitForFunction("window.sources.length === 2");
    await evaluate("window.dispatchEvent(new Event('notification-session-end'))");
    assert.equal(await evaluate("window.sources.filter(s => !s.closed).length"), 0);
    await evaluate("window.renderBell('other-user:school:dapu')");
    await page.waitForFunction("window.sources.length === 3");
    await evaluate("window.dispatchEvent(new StorageEvent('storage', { key: 'nextauth.message', newValue: JSON.stringify({event:'session',data:{trigger:'signout'}}) }))");
    assert.equal(await evaluate("window.sources.filter(s => !s.closed).length"), 0);
    for (const [render, scope] of [["window.renderMarketplace()", "MARKETPLACE"], ["window.renderAdmin()", "ADMIN"]]) {
      await evaluate(render);
      await page.waitForFunction("window.sources.filter(s => !s.closed).length === 1");
      const feed = { ...value, notifications: [{ ...notification, scope }] };
      await page.evaluate(value => {
        const w = window as unknown as { emit: (v: unknown) => void; sources: EventTarget[] };
        w.emit(value); w.emit(value);
        w.sources.at(-1)!.dispatchEvent(new MessageEvent("notification", { data: JSON.stringify(value.notifications[0]) }));
      }, feed);
      await page.getByRole("button", { name: "Notifications, 1 unread", exact: true }).waitFor();
      await page.evaluate(value => { (window as unknown as { emit: (v: unknown) => void }).emit({ ...value, notifications: value.notifications.map(n => ({ ...n, read: true })), unreadCount: 0 }); }, feed);
      await page.getByRole("button", { name: "Notifications", exact: true }).waitFor();
    }
    await evaluate("window.unmountBell()");
    assert.equal(await evaluate("window.sources.filter(s => !s.closed).length"), 0);
  } finally { await browser.close(); }
});
