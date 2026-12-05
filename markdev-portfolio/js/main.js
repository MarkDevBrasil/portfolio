const menuToggle = document.querySelector("#menuToggle");
const nav = document.querySelector("#nav");
menuToggle?.addEventListener("click", () => {
  nav.classList.toggle("open");
  menuToggle.setAttribute("aria-label", nav.classList.contains("open") ? "Fechar menu" : "Abrir menu");
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

const revealTargets = document.querySelectorAll(".project, .stack-card, .about-copy, .terminal-card");
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealTargets.forEach(el => {
  el.classList.add("reveal");
  observer.observe(el);
});

// Subtle pointer-following highlight for desktop, with no dependency.
if (window.matchMedia("(pointer:fine)").matches) {
  const glow = document.createElement("div");
  glow.className = "pointer-glow";
  document.body.appendChild(glow);
  window.addEventListener("pointermove", (event) => {
    glow.style.setProperty("--x", `${event.clientX}px`);
    glow.style.setProperty("--y", `${event.clientY}px`);
  }, { passive: true });
}

// Stagger the reveal of repeated cards for a more lively scroll experience.
document.querySelectorAll(".project, .stack-card").forEach((el, index) => {
  el.style.transitionDelay = `${Math.min(index % 5, 4) * 70}ms`;
});
