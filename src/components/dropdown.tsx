"use client";

// The app's dropdown. Use this instead of the browser's <select>, which looks different on every device (ESLint blocks
// <select> in src/).
//
//   Controlled:   <Dropdown value={level} onChange={setLevel} options={[{ value: "100", label: "100 Level" }]} />
//   In a form:    <Dropdown name="level" defaultValue="" required placeholder="Select a level…" options={…} />
//
// The second form needs no state, so server components can use it: the choice is submitted under `name`, like a <select>.
//
// Label it one of three ways: wrap it in a <label>, pass `labelId` (the id of the visible label), or pass `aria-label`.
//
// How it behaves:
//   - The list opens below the field, or above it when there's more room there, and floats over everything else (Popover
//     API), so scrolling tables and dialogs can't cut it off.
//   - Keys: ↓ ↑ Enter Space open it; inside, ↓ ↑ Home End move, Enter / Space choose, Escape closes, Tab closes and moves
//     on, and typing letters jumps to a matching option. (WAI-ARIA select-only combobox; focus moves to the list while open.)
//   - `search` puts a search box at the top of the list, for long lists. It matches the start of any word, ignoring accents.
//   - `required` blocks the form's submit until something is chosen, and shows a message under the field.
//   - Styles are in dropdown.css, loaded by globals.css.
//   - Like a <select>, a form field with no placeholder and no default starts on its first option.

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, LoaderCircle, Search } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
  // Options next to each other with the same group get a small heading above them.
  group?: string;
  // Shown before the label, in the list and in the field.
  icon?: ReactNode;
  // Other words the search box should find this option by.
  keywords?: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value?: string | null;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  // Options are still being fetched: shows "Loading…" and locks the field, so it never looks like there are no options.
  loading?: boolean;
  // Shown in the field. Without one, the field shows the chosen option's own icon.
  icon?: ReactNode;
  search?: boolean;
  // sm: inside tables and toolbars. md: next to normal fields. lg: next to the Marketplace's tall fields.
  size?: "sm" | "md" | "lg";
  // id for the field itself, so a <label htmlFor> can point at it. The list gets `${id}-list`.
  id?: string;
  labelId?: string;
  "aria-label"?: string;
  // Extra classes for the wrapper (width, margins).
  className?: string;
}

const MAX_LIST_HEIGHT = 420; // 13 rows, so a list of months fits without scrolling
const MAX_SEARCH_LIST_HEIGHT = 290; // shorter, since you can type instead of scrolling
const GAP = 6; // between the field (and its 3px focus ring) and the list
const EDGE = 8; // kept clear at the edges of the screen

// "Côte d’Ivoire" → " cote d ivoire", so a search can match the start of any word.
const searchable = (text: string) =>
  ` ${text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;

export function Dropdown({
  options,
  value,
  defaultValue,
  onChange,
  name,
  required = false,
  placeholder,
  disabled = false,
  loading = false,
  icon,
  search = false,
  size = "md",
  id: idProp,
  labelId,
  "aria-label": ariaLabel,
  className = "",
}: DropdownProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-list`;
  const errorId = `${id}-error`;
  const optionId = (index: number) => `${id}-option-${index}`;

  const [ownValue, setOwnValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState("");
  const [missing, setMissing] = useState(false); // a submit was blocked because nothing is chosen
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLElement>(null); // the floating panel: the list itself, or the search box and the list
  const inputRef = useRef<HTMLInputElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const controlled = value !== undefined;
  const matchIndex = options.findIndex((o) => o.value === (controlled ? value : ownValue));
  const selectedIndex = matchIndex < 0 && !controlled && placeholder === undefined && options.length > 0 ? 0 : matchIndex;
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
  const currentValue = selected?.value ?? "";

  const locked = disabled || loading;
  const isOpen = open && !locked;
  const showError = missing && !currentValue && !locked;
  // The options in the list right now. `active` counts within these.
  const shown = search && query.trim()
    ? options.filter((o) => searchable(`${o.label} ${o.keywords ?? ""}`).includes(searchable(query)))
    : options;
  const lastIndex = Math.max(0, shown.length - 1);
  const fieldIcon = icon ?? (loading ? null : selected?.icon);

  const openList = (highlight = Math.max(0, selectedIndex)) => {
    if (locked) return;
    setQuery("");
    setActive(Math.min(Math.max(0, options.length - 1), highlight));
    setOpen(true);
  };
  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };
  const choose = (index: number) => {
    const option = shown[index];
    if (option && option.value !== currentValue) {
      setOwnValue(option.value);
      onChange?.(option.value);
    }
    close(true);
  };

  // While open: show the list above the page, keep it attached to the field, and close on a press anywhere else.
  useLayoutEffect(() => {
    const list = listRef.current;
    const button = buttonRef.current;
    if (!isOpen || !list || !button) return;

    list.showPopover?.();
    const fullHeight = list.scrollHeight + 2; // before a search shortens it
    const fullWidth = search ? list.offsetWidth : 0; // so results don't make it narrower while typing
    const viewport = search ? window.visualViewport : null; // what a phone's keyboard leaves visible while searching

    const tallest = search ? MAX_SEARCH_LIST_HEIGHT : MAX_LIST_HEIGHT;

    const place = () => {
      const field = button.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      const upperEdge = Math.min(field.top - GAP, bottom - EDGE); // where a list opening upwards ends
      const below = bottom - field.bottom - GAP - EDGE;
      const above = upperEdge - top - EDGE;
      const needed = Math.min(tallest, search ? fullHeight : list.scrollHeight + 2);
      const up = below < needed && above > below;
      const maxHeight = Math.max(96, Math.min(tallest, up ? above : below));
      list.style.minWidth = `${Math.max(field.width, Math.min(fullWidth, window.innerWidth - 2 * EDGE))}px`;
      list.style.maxWidth = `${Math.max(field.width, Math.min(440, window.innerWidth - 2 * EDGE))}px`;
      list.style.maxHeight = `${maxHeight}px`;
      // Opening upwards, a list that got shorter would pull the search box down while typing.
      list.style.minHeight = search && up ? `${Math.min(maxHeight, needed)}px` : "";
      list.style.top = up ? "auto" : `${field.bottom + GAP}px`;
      list.style.bottom = up ? `${window.innerHeight - upperEdge}px` : "auto";
      list.style.right = "auto";
      list.style.left = `${Math.max(EDGE, Math.min(field.left, window.innerWidth - list.offsetWidth - EDGE))}px`;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };

    place();
    // On a touch screen the search box waits for a tap, so the keyboard doesn't cover the list straight away.
    const target = search ? list.querySelector<HTMLElement>(window.matchMedia("(pointer: coarse)").matches ? "ul" : "input") : list;
    target?.focus({ preventScroll: true });
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    viewport?.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      viewport?.removeEventListener("resize", place);
    };
  }, [isOpen, search]);

  // Keep the highlighted option in view. Scrolls the list only, never the page.
  useEffect(() => {
    const list = listRef.current;
    const row = isOpen ? document.getElementById(`${id}-option-${active}`) : null;
    if (!list || !row) return;
    const box = list.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    const top = box.top + (list.querySelector<HTMLElement>(".dropdown-search")?.offsetHeight ?? 0);
    if (rowBox.top < top) list.scrollTop -= top - rowBox.top + 1;
    else if (rowBox.bottom > box.bottom) list.scrollTop += rowBox.bottom - box.bottom + 1;
  }, [isOpen, active, query, id]);

  // A form reset (React also does one after a server action) goes back to the default, as it would for a <select>.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const onReset = () => {
      setOwnValue(defaultValue ?? "");
      setMissing(false);
    };
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [defaultValue]);

  const onButtonKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openList();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openList(selectedIndex >= 0 ? selectedIndex : options.length - 1);
    }
  };

  const onListKeyDown = (e: React.KeyboardEvent) => {
    // In the search box, these edit the text; everything else below works as in the list.
    if (e.target instanceof HTMLInputElement && (e.nativeEvent.isComposing || ["Home", "End"].includes(e.key) || e.key.length === 1)) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => Math.min(lastIndex, i + 1));
        return;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => Math.max(0, i - 1));
        return;
      case "Home":
        e.preventDefault();
        setActive(0);
        return;
      case "End":
        e.preventDefault();
        setActive(lastIndex);
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (search && shown.length === 0) return;
        choose(active);
        return;
      case "Escape":
        // Close only the list, not the dialog it may be in.
        e.preventDefault();
        e.stopPropagation();
        close(true);
        return;
      case "Tab":
        // Hand focus back first, so Tab moves on from the field.
        close(true);
        return;
    }
    // Type-ahead: letters typed within half a second build a prefix to jump to.
    if (shown.length > 0 && e.key.length === 1 && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const now = e.timeStamp;
      const continuing = now - typed.current.at < 500;
      const prefix = (continuing ? typed.current.text : "") + e.key.toLowerCase();
      typed.current = { text: prefix, at: now };
      // A new prefix starts after the current row, so pressing the same letter again moves to the next match.
      const start = prefix.length > 1 ? active : active + 1;
      const order = [...shown.keys()].map((k) => (start + k) % shown.length);
      const match = order.find((i) => shown[i].label.toLowerCase().startsWith(prefix));
      if (match !== undefined) setActive(match);
    }
  };

  // Inside a <label>, a click in the list would otherwise also press the field and reopen the list.
  const keepClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const activeId = shown.length > 0 ? optionId(active) : undefined;
  const rows = shown.length === 0 ? (
    <li role="option" aria-selected={false} aria-disabled="true" className="dropdown-option">
      {options.length === 0 ? "No options available" : "No matches"}
    </li>
  ) : shown.map((option, index) => [
    option.group && option.group !== shown[index - 1]?.group && (
      <li key={`group-${option.group}`} role="presentation" className="dropdown-group">
        {option.group}
      </li>
    ),
    <li
      key={option.value}
      id={optionId(index)}
      role="option"
      aria-selected={option === selected}
      data-value={option.value}
      data-active={index === active || undefined}
      // mousedown would blur the list before click lands; keep focus where it is.
      onMouseDown={(e) => e.preventDefault()}
      onMouseMove={() => active !== index && setActive(index)}
      onClick={() => choose(index)}
      className="dropdown-option"
    >
      {option.icon && <span className="dropdown-option-icon">{option.icon}</span>}
      <span>{option.label}</span>
      {option === selected && <Check size={16} aria-hidden />}
    </li>,
  ]);

  return (
    <span ref={rootRef} className={`dropdown ${className}`} data-size={size}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        disabled={locked}
        data-invalid={showError || undefined}
        aria-busy={loading || undefined}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-labelledby={labelId}
        aria-required={required || undefined}
        aria-describedby={showError ? errorId : undefined}
        onClick={() => (isOpen ? close(false) : openList())}
        onKeyDown={onButtonKeyDown}
        className="dropdown-button"
      >
        {fieldIcon && <span className="dropdown-icon">{fieldIcon}</span>}
        <span className="dropdown-value" data-placeholder={loading || !selected || undefined}>
          {loading ? "Loading…" : (selected?.label ?? placeholder ?? "Select…")}
        </span>
        {loading ? (
          <LoaderCircle size={16} aria-hidden className="animate-spin dropdown-icon" />
        ) : (
          <ChevronDown size={16} aria-hidden className="dropdown-icon dropdown-chevron" />
        )}
      </button>

      {(name || required) && (
        <input
          ref={inputRef}
          className="dropdown-form-value"
          name={name}
          tabIndex={-1}
          aria-hidden="true"
          autoComplete="off"
          required={required}
          disabled={locked}
          value={currentValue}
          onChange={() => {}}
          onInvalid={(e) => {
            e.preventDefault();
            setMissing(true);
            // Only the first problem in the form takes focus. Wait a tick: the browser moves focus after this event.
            if (e.currentTarget.form?.querySelector("input:invalid, textarea:invalid") === e.currentTarget) {
              setTimeout(() => buttonRef.current?.focus(), 0);
            }
          }}
        />
      )}
      {showError && (
        <span id={errorId} role="alert" className="dropdown-error">
          Please choose an option.
        </span>
      )}

      {isOpen && (search ? (
        <div ref={(el) => { listRef.current = el; }} popover="manual" tabIndex={-1} onKeyDown={onListKeyDown} onClick={keepClick} className="dropdown-list">
          <div className="dropdown-search">
            <Search size={16} aria-hidden className="dropdown-icon" />
            <input
              type="text"
              role="combobox"
              aria-label="Search"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={listId}
              aria-activedescendant={activeId}
              placeholder="Search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
            />
          </div>
          <ul id={listId} role="listbox" tabIndex={-1} aria-label={ariaLabel} aria-labelledby={labelId} aria-activedescendant={activeId}>
            {rows}
          </ul>
        </div>
      ) : (
        <ul
          ref={(el) => { listRef.current = el; }}
          id={listId}
          role="listbox"
          popover="manual"
          tabIndex={-1}
          aria-label={ariaLabel}
          aria-labelledby={labelId}
          aria-activedescendant={activeId}
          onKeyDown={onListKeyDown}
          onClick={keepClick}
          className="dropdown-list"
        >
          {rows}
        </ul>
      ))}
    </span>
  );
}
