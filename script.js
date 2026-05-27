const mainSections = [...document.querySelectorAll("main > section")];
const analysisStart = document.getElementById("analysis");
const solutionStart = document.getElementById("solutions");
let page = "home";
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

mainSections.forEach((section) => {
  if (section === analysisStart) page = "analysis";
  if (section === solutionStart) page = "solutions";
  section.dataset.page = page;
});

const navLinks = [...document.querySelectorAll(".site-header nav a")];
const brand = document.querySelector(".brand");
const memoryButton = document.querySelector(".memory-button");
const memoryMap = document.getElementById("memory-map");
const memoryLinks = [...document.querySelectorAll(".memory-map a[href^='#']")];

function pageForTarget(target, hash = "") {
  if (!target) return hash === "#solutions" ? "solutions" : hash === "#analysis" ? "analysis" : "home";
  if (target.id === "top") return "home";
  const pageSection = target.matches("main > section") ? target : target.closest("main > section");
  return pageSection?.dataset.page || "home";
}

function pageFromHash(hash) {
  const target = hash ? document.getElementById(hash.slice(1)) : null;
  return pageForTarget(target, hash);
}

function revealCurrentPage(nextPage) {
  document.querySelectorAll(`[data-page="${nextPage}"]`).forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      section.classList.add("is-visible");
    }
  });
}

function setPage(nextPage, targetId = nextPage === "solutions" ? "solutions" : nextPage === "analysis" ? "analysis" : "top", behavior = "smooth") {
  document.body.classList.toggle("page-home", nextPage === "home");
  document.body.classList.toggle("page-solutions", nextPage === "solutions");
  document.body.classList.toggle("page-analysis", nextPage === "analysis");

  const scrollToTarget = () => {
    const fallbackId = nextPage === "solutions" ? "solutions" : nextPage === "analysis" ? "analysis" : "top";
    const target = document.getElementById(targetId) || document.getElementById(fallbackId);
    if (!target) return;
    const headerOffset = Math.min(80, window.innerHeight * 0.09);
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(0, top), left: 0, behavior });
    revealCurrentPage(nextPage);
  };

  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  requestAnimationFrame(() => requestAnimationFrame(scrollToTarget));
  window.setTimeout(scrollToTarget, behavior === "auto" ? 30 : 120);
  window.setTimeout(scrollToTarget, 450);
  window.setTimeout(scrollToTarget, 950);

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    link.classList.toggle("is-active", href === `#${nextPage}`);
  });
}

setPage(pageFromHash(window.location.hash), window.location.hash.replace("#", "") || "top", "auto");

[...navLinks, brand].filter(Boolean).forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");
    if (!href?.startsWith("#")) return;
    event.preventDefault();
    const nextPage = href === "#solutions" ? "solutions" : href === "#analysis" ? "analysis" : "home";
    const targetId = href.replace("#", "") || "top";
    history.pushState(null, "", href);
    setPage(nextPage, targetId);
  });
});

document.querySelectorAll("a[href^='#']").forEach((link) => {
  if (link.closest(".site-header")) return;
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const nextPage = pageForTarget(target, `#${id}`);
    history.pushState(null, "", `#${id}`);
    setPage(nextPage, id);
    closeMemoryMap();
  });
});

window.addEventListener("popstate", () => {
  setPage(pageFromHash(window.location.hash), window.location.hash.replace("#", "") || "top");
});

const revealItems = document.querySelectorAll("main > section, .archive-collage figure, .rooted-cases article, .curation-room article");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { rootMargin: "0px 0px -10% 0px", threshold: 0.04 });

revealItems.forEach((item) => {
  item.classList.add("reveal");
  revealObserver.observe(item);
});

document.querySelectorAll("video").forEach((video) => {
  video.removeAttribute("controls");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  const stage = video.closest(".video-stage, .final-window");
  const fail = () => stage?.classList.add("video-failed");
  video.addEventListener("error", fail);
  video.addEventListener("stalled", fail);
  const play = () => video.play().catch(() => {});
  play();
  window.setTimeout(() => {
    if (video.readyState < 2) fail();
  }, 1400);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) play();
  });
});

document.querySelectorAll(".hover-reveal img").forEach((image) => {
  image.addEventListener("click", (event) => {
    const group = image.closest(".hover-reveal");
    group?.querySelectorAll("img").forEach((item) => {
      item.classList.toggle("is-touched", item === image && !item.classList.contains("is-touched"));
    });
    event.stopPropagation();
  });
});

document.addEventListener("click", (event) => {
  if (event.target.closest(".hover-reveal")) return;
  document.querySelectorAll(".hover-reveal img.is-touched").forEach((image) => {
    image.classList.remove("is-touched");
  });
});

function openMemoryMap() {
  if (!memoryButton || !memoryMap) return;
  memoryMap.classList.add("is-open");
  memoryMap.setAttribute("aria-hidden", "false");
  memoryButton.setAttribute("aria-expanded", "true");
  memoryMap.scrollTop = 0;
  updateMemoryActive();
}

function closeMemoryMap() {
  if (!memoryButton || !memoryMap) return;
  memoryMap.classList.remove("is-open");
  memoryMap.setAttribute("aria-hidden", "true");
  memoryButton.setAttribute("aria-expanded", "false");
}

function toggleMemoryMap() {
  if (memoryMap?.classList.contains("is-open")) closeMemoryMap();
  else openMemoryMap();
}

memoryButton?.addEventListener("click", (event) => {
  event.stopPropagation();
  toggleMemoryMap();
});

memoryMap?.addEventListener("click", (event) => {
  event.stopPropagation();
});

document.addEventListener("click", () => closeMemoryMap());

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMemoryMap();
});

function updateMemoryActive() {
  if (!memoryLinks.length) return;
  const offset = Math.min(170, window.innerHeight * .22);
  let current = memoryLinks[0];

  memoryLinks.forEach((link) => {
    const id = link.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    const section = target.matches("main > section") ? target : target.closest("main > section");
    if (section && getComputedStyle(section).display === "none") return;
    const top = target.getBoundingClientRect().top;
    if (top <= offset) current = link;
  });

  memoryLinks.forEach((link) => {
    link.classList.toggle("is-active", link === current);
  });
}

window.addEventListener("scroll", updateMemoryActive, { passive: true });
window.addEventListener("resize", updateMemoryActive);
window.setTimeout(updateMemoryActive, 300);
