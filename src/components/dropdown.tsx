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
//   - `required` blocks the form's submit until something is chosen, and shows a message under the field.
//   - Styles are in dropdown.css, loaded by globals.css.
//   - Like a <select>, a form field with no placeholder and no default starts on its first option.

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, LoaderCircle } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
  // Options next to each other with the same group get a small heading above them.
  group?: string;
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
  icon?: ReactNode;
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
const GAP = 4; // between the field and the list
const EDGE = 8; // kept clear at the edges of the screen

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
  const [missing, setMissing] = useState(false); // a submit was blocked because nothing is chosen
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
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
  const lastIndex = Math.max(0, options.length - 1);

  const openList = (highlight = Math.max(0, selectedIndex)) => {
    if (locked) return;
    setActive(Math.min(lastIndex, highlight));
    setOpen(true);
  };
  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };
  const choose = (index: number) => {
    const option = options[index];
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

    const place = () => {
      const field = button.getBoundingClientRect();
      const below = window.innerHeight - field.bottom - GAP - EDGE;
      const above = field.top - GAP - EDGE;
      const up = below < Math.min(MAX_LIST_HEIGHT, list.scrollHeight + 2) && above > below;
      list.style.minWidth = `${field.width}px`;
      list.style.maxWidth = `${Math.max(field.width, Math.min(440, window.innerWidth - 2 * EDGE))}px`;
      list.style.maxHeight = `${Math.max(96, Math.min(MAX_LIST_HEIGHT, up ? above : below))}px`;
      list.style.top = up ? "auto" : `${field.bottom + GAP}px`;
      list.style.bottom = up ? `${window.innerHeight - field.top + GAP}px` : "auto";
      list.style.right = "auto";
      list.style.left = `${Math.max(EDGE, Math.min(field.left, window.innerWidth - list.offsetWidth - EDGE))}px`;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };

    list.showPopover?.();
    place();
    list.focus({ preventScroll: true });
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [isOpen]);

  // Keep the highlighted option in view. Scrolls the list only, never the page.
  useEffect(() => {
    const list = listRef.current;
    const row = isOpen ? document.getElementById(`${id}-option-${active}`) : null;
    if (!list || !row) return;
    const box = list.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    if (rowBox.top < box.top) list.scrollTop -= box.top - rowBox.top + 1;
    else if (rowBox.bottom > box.bottom) list.scrollTop += rowBox.bottom - box.bottom + 1;
  }, [isOpen, active, id]);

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
      openList(selectedIndex >= 0 ? selectedIndex : lastIndex);
    }
  };

  const onListKeyDown = (e: React.KeyboardEvent) => {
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
    if (options.length > 0 && e.key.length === 1 && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const now = e.timeStamp;
      const continuing = now - typed.current.at < 500;
      const prefix = (continuing ? typed.current.text : "") + e.key.toLowerCase();
      typed.current = { text: prefix, at: now };
      // A new prefix starts after the current row, so pressing the same letter again moves to the next match.
      const start = prefix.length > 1 ? active : active + 1;
      const order = [...options.keys()].map((k) => (start + k) % options.length);
      const match = order.find((i) => options[i].label.toLowerCase().startsWith(prefix));
      if (match !== undefined) setActive(match);
    }
  };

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
        {icon && <span className="dropdown-icon">{icon}</span>}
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

      {isOpen && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          popover="manual"
          tabIndex={-1}
          aria-label={ariaLabel}
          aria-labelledby={labelId}
          aria-activedescendant={options.length > 0 ? optionId(active) : undefined}
          onKeyDown={onListKeyDown}
          // Inside a <label>, a click here would otherwise also press the field and reopen the list.
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="dropdown-list"
        >
          {options.length === 0 && (
            <li role="option" aria-selected={false} aria-disabled="true" className="dropdown-option">
              No options available
            </li>
          )}
          {options.map((option, index) => [
            option.group && option.group !== options[index - 1]?.group && (
              <li key={`group-${option.group}`} role="presentation" className="dropdown-group">
                {option.group}
              </li>
            ),
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selectedIndex}
              data-value={option.value}
              data-active={index === active || undefined}
              // mousedown would blur the list before click lands; keep focus where it is.
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => active !== index && setActive(index)}
              onClick={() => choose(index)}
              className="dropdown-option"
            >
              <span>{option.label}</span>
              {index === selectedIndex && <Check size={16} aria-hidden />}
            </li>,
          ])}
        </ul>
      )}
    </span>
  );
}
