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
if (family && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  family.classList.add("motion-ready");
  const reveal = new IntersectionObserver((entries, observer) => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    family.classList.add("in-view");
    observer.disconnect();
  }, { threshold: .16 });
  reveal.observe(family);
}
