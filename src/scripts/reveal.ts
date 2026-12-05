/**
 * Home page sections and cards (`.reveal`) fade in as they scroll into view. Content is visible
 * without this script: only once it runs does `reveals` on <html> hide what is still below the fold,
 * and what is already on screen is never hidden. Off with reduced motion (global.css, "Reveal").
 */
const items = [...document.querySelectorAll<HTMLElement>(".reveal")];
if (items.length && "IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }),
    { rootMargin: "0px 0px -6% 0px" },
  );
  // Read every position first, then write, so the page is laid out once.
  const below = items.map((item) => item.getBoundingClientRect().top > innerHeight);
  items.forEach((item, index) => (below[index] ? observer.observe(item) : item.classList.add("is-visible")));
  document.documentElement.classList.add("reveals");
}
