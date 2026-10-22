import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface MenuOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
  icon?: ReactNode;
  /** Language of the label, so screen readers read "Deutsch" in German. */
  lang?: string;
}

/**
 * Our own dropdown (language, theme): a pill button and a listbox panel styled like the rest of the
 * site, instead of the browser's native select. Arrows, Home/End, Enter and Esc work; a click outside
 * closes it. `up` opens above the button (footer), and inside the mobile menu the panel sits in the flow.
 */
export function Menu<T extends string>({
  label,
  icon,
  value,
  options,
  onSelect,
  placement = "down",
  columns = 1,
}: {
  label: string;
  icon: ReactNode;
  value: T;
  options: MenuOption<T>[];
  onSelect: (value: T) => void;
  placement?: "down" | "up";
  columns?: 1 | 2;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selected = options[selectedIndex];

  // Runs on open only: the selection can't change while the panel is open.
  useEffect(() => {
    if (!open) return;
    setActive(selectedIndex);
    list.current?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  const choose = (index: number) => {
    onSelect(options[index].value);
    close();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((index) => (index === last ? 0 : index + 1)),
      ArrowUp: () => setActive((index) => (index === 0 ? last : index - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: close,
    };
    if (event.key === "Tab") {
      setOpen(false);
    } else if (moves[event.key]) {
      event.preventDefault();
      moves[event.key]();
    }
  };

  return (
    <div className={`menu menu-${placement}${columns === 2 ? " menu-wide" : ""}`} ref={root}>
      <button
        ref={trigger}
        type="button"
        className="menu-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${selected.label}`}
        title={label}
        onClick={() => setOpen((value) => !value)}
      >
        {icon}
        <span className="menu-trigger-label" lang={selected.lang}>
          {selected.label}
        </span>
        <svg className="menu-chevron" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul
          id={id}
          ref={list}
          className="menu-list"
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onKeyDown}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              aria-selected={option.value === value}
              className={`menu-option${index === active ? " is-active" : ""}`}
              lang={option.lang}
              onPointerEnter={() => setActive(index)}
              onClick={() => choose(index)}
            >
              {option.icon}
              <span className="menu-option-text">
                {option.label}
                {option.hint && <small>{option.hint}</small>}
              </span>
              {option.value === value && (
                <svg className="menu-check" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
