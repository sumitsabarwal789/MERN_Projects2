// Resolves a CSS color token (e.g. --color-accent) to a concrete color three.js can use,
// so 3D scenes follow the Astryx theme instead of hard-coding the brand color.
export function readTokenColor(token, fallback) {
  if (typeof document === "undefined") return fallback;
  const probe = document.createElement("span");
  probe.style.color = `var(${token}, ${fallback})`;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color || fallback;
}
