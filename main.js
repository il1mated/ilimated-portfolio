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

const motion = matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 741px)");
const hero = document.querySelector(".hero");
const orb = document.querySelector(".orb");
function rest() {
  for (const prop of ["--x", "--y", "--roll"]) orb.style.removeProperty(prop);
}
function follow({clientX, clientY}) {
  const bounds = hero.getBoundingClientRect();
  const x = (clientX - bounds.left) / bounds.width - .5;
  const y = (clientY - bounds.top) / bounds.height - .5;
  orb.style.setProperty("--x", x * 18 + "px");
  orb.style.setProperty("--y", y * 26 + "px");
  orb.style.setProperty("--roll", x * 6 + "deg");
}
function setMotion() {
  if (motion.matches) hero.addEventListener("pointermove", follow);
  else {
    hero.removeEventListener("pointermove", follow);
    rest();
  }
}
hero.addEventListener("pointerleave", rest);
motion.addEventListener("change", setMotion);
setMotion();
