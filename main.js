const finish = document.querySelector(".finish");
const finishName = finish.querySelector(".finish-name");
finish.hidden = false;
finish.addEventListener("click", (event) => {
  const selected = event.target.closest("button[data-finish]");
  if (!selected) return;
  document.documentElement.dataset.finish = selected.dataset.finish;
  finishName.textContent = selected.dataset.label;
  for (const button of finish.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === selected));
  }
});

const wordmark = document.querySelector(".wordmark");
const letters = [...wordmark.querySelectorAll(".glyph")];
const fancy = matchMedia("(prefers-reduced-motion: reduce)");
const identityHues = [164,188,202,229,251,275,304,325];
let hoverActive = false;
const clearHover = () => {
  if (!hoverActive) return;
  hoverActive = false;
  for (const letter of letters) letter.removeAttribute("style");
};
wordmark.addEventListener("pointermove", (event) => {
  if (fancy.matches || event.pointerType === "touch") return;
  hoverActive = true;
  const rect = wordmark.getBoundingClientRect();
  const topBias = Math.max(-1, Math.min(1, 2*(event.clientY-rect.top)/rect.height-1));
  const slots = letters.map((letter)=>letter.getBoundingClientRect());
  for (const [i, letter] of letters.entries()) {
    const slot = slots[i];
    const delta = (event.clientX-(slot.left+slot.width/2))/(rect.height*.26);
    const weight = Math.max(0, 1-Math.abs(delta)/1.85)**1.45;
    const strength = weight * (i%2===0?1:-1);
    letter.style.setProperty("--lift", (-weight*(.086-.027*topBias)).toFixed(4)+"em");
    letter.style.setProperty("--tilt", (strength*8+delta*weight*5).toFixed(2)+"deg");
    letter.style.setProperty("--wide", (1+.115*weight).toFixed(3));
    letter.style.setProperty("--stretch", (1+.14*weight).toFixed(3));
    letter.style.setProperty("--hue", (identityHues[i]+topBias*25).toFixed(0));
    letter.style.setProperty("--energy",weight.toFixed(3));
    letter.style.setProperty("--shear",(-delta*weight*12).toFixed(2)+"deg");
  }
});
wordmark.addEventListener("pointerleave",clearHover);
wordmark.addEventListener("pointercancel",clearHover);
fancy.addEventListener("change",clearHover);

window.addEventListener("pointermove", (event) => {
  if (!wordmark.contains(event.target)) clearHover();
}, {capture:true,passive:true});
window.addEventListener("blur",clearHover);

const family = document.querySelector(".device-family");
const progress = document.querySelector(".scroll-progress");
const revealItems = [...document.querySelectorAll("[data-reveal]")];
const clamp = (n) => Math.max(0, Math.min(1, n));
const easeOut = (n) => 1 - (1 - clamp(n)) ** 3;
const smooth = (n) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
let pendingFrame = 0;
let observer;

function drawScroll() {
  pendingFrame = 0;
  if (fancy.matches) return;
  const viewport = document.documentElement.clientHeight;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewport);
  progress.style.transform = `scaleX(${clamp(scrollY / maxScroll)})`;
  const phase = (viewport * .98 - family.getBoundingClientRect().top) / (viewport * .72);
  const monitorPhase = phase / .74;
  const laptopPhase = (phase - .075) / .80;
  const phonePhase = (phase - .17) / .83;
  const monitor = 1 - easeOut(monitorPhase);
  const laptop = 1 - easeOut(laptopPhase);
  const phone = 1 - easeOut(phonePhase);
  for (const [key, value] of Object.entries({
    "--monitor-o": smooth(monitorPhase * 1.5), "--monitor-x": `${monitor*22}px`, "--monitor-y": `${monitor*27}px`, "--monitor-s": 1-monitor*.038,
    "--laptop-o": smooth(laptopPhase * 1.5), "--laptop-x": `${laptop*-27}px`, "--laptop-y": `${laptop*40}px`, "--lid-x": `${laptop*-17}deg`,
    "--phone-o": smooth(phonePhase * 1.55), "--phone-x": `${phone*24}px`, "--phone-y": `${phone*51}px`, "--phone-r": `${phone*4}deg`, "--phone-s": 1-phone*.04
  })) family.style.setProperty(key, value);
}

function cueScroll() {
  if (!pendingFrame && !fancy.matches) pendingFrame = requestAnimationFrame(drawScroll);
}

function setMotion() {
  observer?.disconnect();
  document.documentElement.classList.toggle("motion-on", !fancy.matches);
  if (fancy.matches) {
    for (const item of revealItems) item.classList.remove("reveal-pending");
    return;
  }
  drawScroll();
  if (!("IntersectionObserver" in window)) return;
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("reveal-pending");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -5% 0px" });
  for (const item of revealItems) {
    // Never hide content already on screen, including a deep link or a restored scroll position.
    if (item.getBoundingClientRect().top < innerHeight * .95) continue;
    item.classList.add("reveal-pending");
    observer.observe(item);
  }
}

addEventListener("scroll", cueScroll, { passive: true });
addEventListener("resize", cueScroll, { passive: true });
addEventListener("pageshow", cueScroll);
fancy.addEventListener("change", setMotion);
setMotion();
