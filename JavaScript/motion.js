const hero = document.querySelector(".hero");

hero.addEventListener("mousemove", (event) => {
  const box = hero.getBoundingClientRect();
  hero.style.setProperty("--x", event.clientX + "px");
  hero.style.setProperty("--y", event.clientY - box.top + "px");
});

// ---------- headings and price cards: tell the CSS where the mouse is ----------
document.querySelectorAll("main h1, main h2, .price-card").forEach((item) => {
  item.addEventListener("mousemove", (event) => {
    const box = item.getBoundingClientRect();
    item.style.setProperty("--x", event.clientX - box.left + "px");
    item.style.setProperty("--y", event.clientY - box.top + "px");
  });
});

// ---------- scroll reveal: fade in on the way down, out on the way back up ----------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion) {
  const watcher = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else if (entry.boundingClientRect.top > 0) {
          // it left through the bottom of the screen, so hide it again
          entry.target.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.1 },
  );

  // Each selector is one group; items in a group arrive one after another
  const groups = [
    "main h2",
    ".features-text p, .para-how, .paragraph, .section-sub",
    ".tab-buttons, .toggle-wrap",
    ".card",
    "#clients .step",
    "#musicians .step",
    ".price-card",
    ".faq-item",
    ".signup-box",
    ".footer-items",
  ];
  const oneByOne = [".card", "#clients .step", "#musicians .step", ".price-card", ".faq-item", ".footer-items"];

  groups.forEach((group) => {
    document.querySelectorAll(group).forEach((item, index) => {
      item.classList.add("reveal");
      if (oneByOne.includes(group)) {
        item.style.setProperty("--delay", index * 0.08 + "s");
      }
      watcher.observe(item);
    });
  });
}

// ---------- scroll ruler and the overlapping sections ----------
const overlaps = [
  { pinned: document.querySelector(".features"), slider: document.querySelector(".how") },
  { pinned: document.querySelector(".faq"), slider: document.querySelector(".signup") },
];

const ruler = document.createElement("div");
ruler.className = "ruler";
ruler.setAttribute("aria-hidden", "true"); // decoration, so screen readers skip it
const mark = document.createElement("div");
mark.className = "ruler-mark";
ruler.append(mark);
document.body.append(ruler);

function updateScroll() {
  const page = document.documentElement;
  const distance = page.scrollHeight - window.innerHeight;
  const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
  mark.style.setProperty("--progress", progress);
  mark.dataset.percent = Math.round(progress * 100) + "%";

  // 0 = the pinned section is fully showing, 1 = the next one has covered it
  overlaps.forEach(({ pinned, slider }) => {
    const sliderTop = slider.getBoundingClientRect().top;
    const cover = Math.min(1, Math.max(0, 1 - sliderTop / window.innerHeight));
    pinned.style.setProperty("--cover", reduceMotion ? 0 : cover);
  });
}

function updateSizes() {
  // If a pinned section is taller than the screen, hold it by its bottom edge
  overlaps.forEach(({ pinned }) => {
    const top = Math.min(0, window.innerHeight - pinned.offsetHeight);
    pinned.style.setProperty("--stick-top", top + "px");
  });
  updateScroll();
}

window.addEventListener("scroll", updateScroll, { passive: true });
window.addEventListener("resize", updateSizes);

// Measure again whenever a pinned section changes height (like an FAQ answer opening)
const sizeWatcher = new ResizeObserver(updateSizes);
overlaps.forEach(({ pinned }) => sizeWatcher.observe(pinned));
updateSizes();

// A pinned section confuses links to it, so find its real position first
overlaps.forEach(({ pinned }) => {
  document.querySelectorAll(`a[href="#${pinned.id}"]`).forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      pinned.style.position = "static";
      const top = pinned.getBoundingClientRect().top + window.scrollY;
      pinned.style.position = "";
      window.scrollTo({ top: top });
      history.pushState(null, "", "#" + pinned.id);
    });
  });
});
