// Puppeteer helpers for the shared dropdown (src/app/components/dropdown.tsx). It is a button that opens a listbox, so
// page.select() doesn't work on it. `id` is the button's id; the list is `${id}-list`, and each option has its value
// in data-value.

// puppeteer-core is loaded at run time from PP_DIR, so its types aren't available here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Page = any;

// Ready = its options have loaded and nothing is blocking it.
export const dropdownReady = (page: Page, id: string) => page.waitForSelector(`#${id}:not(:disabled)`, { timeout: 15000 });

async function openDropdown(page: Page, id: string) {
  await dropdownReady(page, id);
  await page.$eval(`#${id}`, (b: Element) => (b as HTMLButtonElement).click());
  await page.waitForSelector(`#${id}-list [role=option]:not([aria-disabled])`, { timeout: 15000 });
}

// The labels it offers (opens it, reads them, closes it again).
export async function dropdownOptions(page: Page, id: string): Promise<string[]> {
  await openDropdown(page, id);
  const labels = await page.$$eval(`#${id}-list [role=option]`, (els: Element[]) => els.map((e) => e.textContent!.trim()));
  await page.keyboard.press("Escape");
  await page.waitForSelector(`#${id}-list`, { hidden: true });
  return labels;
}

// Chooses the option with this value, or the first option when no value is given.
export async function chooseOption(page: Page, id: string, value?: string) {
  await openDropdown(page, id);
  await page.$eval(`#${id}-list [role=option]${value === undefined ? "" : `[data-value="${value}"]`}`, (o: Element) => (o as HTMLElement).click());
  await page.waitForSelector(`#${id}-list`, { hidden: true });
}
