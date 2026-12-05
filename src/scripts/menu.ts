/**
 * Our own dropdown (language, theme) over the markup of Menu.astro: a pill button and a listbox panel
 * instead of the browser's native select. Arrows, Home/End, Enter/Space and Esc work; a click outside
 * closes it; closing with Esc or a choice returns focus to the button.
 */
export function setupMenus(kind: string, onChoose: (option: HTMLElement, event?: MouseEvent) => void) {
  const roots = [...document.querySelectorAll<HTMLElement>(`[data-menu="${kind}"]`)];
  // The HTML holds the options of one menu per kind (Menu.astro `copy`); the others get copies, ids renumbered.
  const source = roots.map((root) => root.querySelector(".menu-list")!).find((list) => list.children.length);
  roots.forEach((root) => {
    const list = root.querySelector<HTMLElement>(".menu-list")!;
    if (source && !list.children.length) {
      list.append(...[...source.children].map((item) => item.cloneNode(true)));
      list.querySelectorAll<HTMLElement>('[role="option"]').forEach((option, index) => {
        option.id = `${list.id}-${index}`;
        // Copies aren't links: crawlers comparing raw and rendered HTML would see 17 new links per copy.
        if (option instanceof HTMLAnchorElement) {
          const plain = document.createElement("span");
          for (const { name, value } of option.attributes) if (name !== "href") plain.setAttribute(name, value);
          plain.dataset.href = option.getAttribute("href")!;
          plain.append(...option.childNodes);
          option.replaceWith(plain);
        }
      });
    }
    setup(root, onChoose);
  });
}

/** Marks `value` as chosen and shows it (label, and the option's icon if it has one) on the button. */
export function select(root: HTMLElement, value: string) {
  const options = [...root.querySelectorAll<HTMLElement>('[role="option"]')];
  const selected = options.find((option) => option.dataset.value === value) ?? options[0];
  options.forEach((option) => option.setAttribute("aria-selected", String(option === selected)));
  const trigger = root.querySelector<HTMLButtonElement>(".menu-trigger")!;
  trigger.querySelector(".menu-trigger-label")!.textContent = selected.dataset.label!;
  trigger.setAttribute("aria-label", `${trigger.title}: ${selected.dataset.label}`);
  const icon = selected.querySelector(":scope > svg:first-child");
  if (icon) trigger.firstElementChild!.replaceWith(icon.cloneNode(true));
}

function setup(root: HTMLElement, onChoose: (option: HTMLElement, event?: MouseEvent) => void) {
  const trigger = root.querySelector<HTMLButtonElement>(".menu-trigger")!;
  const list = root.querySelector<HTMLElement>(".menu-list")!;
  const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
  const last = options.length - 1;
  let active = 0;

  const setActive = (index: number) => {
    options[active].classList.remove("is-active");
    active = index;
    options[active].classList.add("is-active");
    list.setAttribute("aria-activedescendant", options[active].id);
    options[active].scrollIntoView({ block: "nearest" });
  };
  const outside = (event: PointerEvent) => {
    if (!root.contains(event.target as Node)) hide();
  };
  const show = () => {
    list.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    trigger.setAttribute("aria-controls", list.id);
    setActive(Math.max(0, options.findIndex((option) => option.getAttribute("aria-selected") === "true")));
    list.focus();
    document.addEventListener("pointerdown", outside);
  };
  const hide = () => {
    list.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    trigger.removeAttribute("aria-controls");
    document.removeEventListener("pointerdown", outside);
  };
  const close = () => {
    hide();
    trigger.focus();
  };
  const choose = (index: number, event?: MouseEvent) => {
    onChoose(options[index], event);
    close();
  };

  trigger.addEventListener("click", () => (list.hidden ? show() : hide()));
  options.forEach((option, index) => {
    option.addEventListener("pointerenter", () => setActive(index));
    option.addEventListener("click", (event) => choose(index, event));
  });
  list.addEventListener("keydown", (event) => {
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive(active === last ? 0 : active + 1),
      ArrowUp: () => setActive(active === 0 ? last : active - 1),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: close,
    };
    if (event.key === "Tab") {
      hide();
    } else if (moves[event.key]) {
      event.preventDefault();
      moves[event.key]();
    }
  });
}
