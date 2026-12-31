// Ilustrasi SVG untuk kad upgrade
const ART = {
  "Rapid Fire": "M14 22h30M22 32h34M14 42h30",
  "Thrusters": "M32 8l12 26H20zM24 40l-4 16M32 40v18M40 40l4 16",
  "Velocity": "M10 16l20 16-20 16M32 16l20 16-20 16",
  "Power Core": "M32 6l22 13v26L32 58 10 45V19zM32 22a10 10 0 1 0 .1 0",
  "Repair": "M24 10h16v14h14v16H40v14H24V40H10V24h14z",
  "Multi Shot": "M12 32h12M24 32l28-18M24 32h30M24 32l28 18",
  "Piercing": "M6 32h50M44 22l12 10-12 10M20 16v32M32 16v32",
  "Overdrive": "M36 4L14 36h16l-4 24 24-34H34z",
  "Nano Shield": "M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z",
  "Salvage": "M32 8l7 16 17 2-13 12 4 18-15-9-15 9 4-18L8 26l17-2z",
  "Data Cache": "M12 16h40v12H12zM12 36h40v12H12zM18 22h6M18 42h6"
};
function CARD_ART(name) {
  return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ART[name] || ART.Salvage}"/></svg>`;
}
