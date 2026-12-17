const clock = document.querySelector("time");
const format = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Krasnoyarsk", hour: "2-digit", minute: "2-digit"
});
function showTime() {
  clock.textContent = format.format(new Date());
  clock.dateTime = clock.textContent;
}
showTime();
setInterval(showTime, 15000);

const palette = document.querySelector(".palette");
palette.hidden = false;
palette.addEventListener("click", (event) => {
  const choice = event.target.closest("button");
  if (!choice) return;
  document.documentElement.dataset.palette = choice.dataset.color;
  for (const button of palette.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === choice));
  }
});


const wordmark = document.querySelector(".wordmark");
const letters = [...wordmark.querySelectorAll(".glyph")];
const fancy = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
const identityHues = [164,188,202,229,251,275,304,325];
let hoverActive = false;
const clearHover = () => {
  if (!hoverActive) return;
  hoverActive = false;
  for (const letter of letters) letter.removeAttribute("style");
};
wordmark.addEventListener("pointermove", (event) => {
  if (!fancy.matches || event.pointerType === "touch") return;
  hoverActive = true;
  const rect = wordmark.getBoundingClientRect();
  const topBias = Math.max(-1, Math.min(1, 2*(event.clientY-rect.top)/rect.height-1));
  const slots = letters.map((letter)=>letter.getBoundingClientRect());
  for (const [i, letter] of letters.entries()) {
    const slot = slots[i];
    const delta = (event.clientX-(slot.left+slot.width/2))/(rect.height*.26);
    const weight = Math.max(0, 1-Math.abs(delta)/1.85)**1.45;
    const strength = weight * (i%2===0?1:-1);
    letter.style.setProperty("--lift", (-weight*(.135-.043*topBias)).toFixed(4)+"em");
    letter.style.setProperty("--tilt", (strength*13+delta*weight*8).toFixed(2)+"deg");
    letter.style.setProperty("--wide", (1+.115*weight).toFixed(3));
    letter.style.setProperty("--stretch", (1+.245*weight).toFixed(3));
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

const stage = document.querySelector(".race-stage");
function loadRace() {
  const script = document.createElement("script");
  script.src = "assets/race.js?v=ilm63";
  script.async = true;
  document.head.append(script);
}
const seeRace = new IntersectionObserver(([entry],observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  if ("requestIdleCallback" in window) requestIdleCallback(loadRace,{timeout:650});
  else setTimeout(loadRace,100);
},{rootMargin:"120px"});
seeRace.observe(stage);
