// SPACE SURVIVAL: Phase 1 (core) + Phase 2 (progression)
(function () {
"use strict";
const canvas = document.getElementById("spaceCanvas");
if (!canvas) return;
const ctx = canvas.getContext("2d");
const box = document.getElementById("spaceBox");
const panel = document.getElementById("spacePanel");
const W = canvas.width, H = canvas.height;

// ===== BALANCE (ubah di sini) =====
const MAX_LIVES = 3, SKILL_LEVELS = [2, 5, 8, 12, 16];
// EXP: Lv1 = 20, naik beransur (tak meletup di level tinggi)
const xpNeed = lv => Math.round((20 + 18 * Math.pow(lv - 1, 1.35)) / 5) * 5;
const ENEMIES = {
  basic: { r: 18, hp: 2, speed: 130, score: 10, xp: 20, color: "#D5575E" },
  fast:  { r: 13, hp: 1, speed: 240, score: 20, xp: 25, color: "#ffd166" },
  tank:  { r: 30, hp: 8, speed: 75,  score: 50, xp: 60, color: "#9b7bff" }
};
const RARITY = {
  Common:    { weight: 60, color: "#A6A8A9" },
  Rare:      { weight: 27, color: "#55b7ff" },
  Epic:      { weight: 10, color: "#b77bff" },
  Legendary: { weight: 3,  color: "#ffc53d" },
  Mythic:    { weight: 1,  color: "#ff5c9d" }
};
// Tambah upgrade baru: satu baris sahaja. max = berapa kali boleh diambil
const UPGRADES = [
  { icon: "⚡", name: "Rapid Fire", rarity: "Common", text: "Tembak 15% lebih laju", max: 5, apply: p => p.delay *= 0.85 },
  { icon: "🚀", name: "Thrusters", rarity: "Common", text: "Kapal 12% lebih laju", max: 4, apply: p => p.speed *= 1.12 },
  { icon: "💨", name: "Velocity", rarity: "Common", text: "Peluru 20% lebih laju", max: 3, apply: p => p.shot *= 1.2 },
  { icon: "💥", name: "Power Core", rarity: "Rare", text: "Damage +1", max: 5, apply: p => p.damage++ },
  { icon: "❤️", name: "Repair", rarity: "Rare", text: "Pulihkan 1 nyawa", max: 99, can: p => p.lives < MAX_LIVES, apply: p => p.lives++ },
  { icon: "🔱", name: "Multi Shot", rarity: "Epic", text: "Tambah 1 laras", max: 2, apply: p => p.guns++ },
  { icon: "🗡️", name: "Piercing", rarity: "Legendary", text: "Peluru tembus 2 musuh lagi", max: 2, apply: p => p.pierce += 2 },
  { name: "Overdrive", rarity: "Mythic", text: "+2 Damage", max: 1, apply: p => p.damage += 2 },
  { name: "Nano Shield", rarity: "Epic", text: "Shield 8s", max: 99, apply: () => buff.shield = 8 },
  { name: "Salvage", rarity: "Common", text: "+500 Score", max: 999, apply: () => score += 500 },
  { name: "Data Cache", rarity: "Common", text: "+25% EXP bar", max: 999, apply: () => xp += Math.round(need * 0.25) }
];

let state = "menu", player, bullets, enemies, sparks, score, xp, need, level, time, kills, wave, spawn, shake, taken;
let shots, zaps, storms, boss, bossNo, bossAt, boltT, stormT, note, noteT, launchT = 0, clock = 0;
const THEME_EVERY = 30; // saat sebelum theme auto tukar
// ===== ENVIRONMENT: rgb ditulis "r,g,b" =====
const THEMES = [
  { name: "Crimson Space", bg: "18,18,23", fog: "182,42,45", planet: "213,87,94", neb: "90,60,200" },
  { name: "Planet Verdant", bg: "6,28,18", fog: "46,190,100", planet: "110,220,120", neb: "150,220,60", ground: "#1f6b3a" },
  { name: "Frost Orbit", bg: "8,22,40", fog: "80,180,255", planet: "180,230,255", neb: "60,220,230", ground: "#4d7f9e" },
  { name: "Violet Nebula", bg: "25,10,40", fog: "180,70,230", planet: "200,130,255", neb: "255,80,180" },
  { name: "Golden Dunes", bg: "34,20,8", fog: "240,150,40", planet: "255,200,90", neb: "230,100,50", ground: "#8a5a22" }
];
// ===== POWER-UP SEMENTARA (time = saat) =====
const BOOSTS = {
  xp: { label: "2x XP", icon: "XP", color: "#ffe45c", time: 15 },
  double: { label: "Double Shot", icon: "×2", color: "#6ff3ff", time: 12 },
  shield: { label: "Shield", icon: "S", color: "#7dff9b", time: 8 }
};
let theme = THEMES[0], oldTheme = THEMES[0], fade = 1, buff = {}, items = [], dropT = 12;
let best = 0, drag = null, last = performance.now();
const keys = new Set();
try { best = Number(localStorage.getItem("spaceSurvivalBest")) || 0; } catch (e) {}
const stars = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() + 0.2 }));

function reset() {
  player = { x: 90, y: H / 2, lives: MAX_LIVES, speed: 320, delay: 0.3, shot: 620, damage: 1, guns: 1, pierce: 0, cool: 0, safe: 0 };
  bullets = []; enemies = []; sparks = []; taken = {}; keys.clear(); drag = null;
  shots = []; zaps = []; storms = []; boss = null; bossNo = 0; bossAt = 35; boltT = stormT = noteT = 0;
  player.fire = player.bolt = player.storm = 0;
  theme = oldTheme = THEMES[0]; fade = 1; buff = {}; items = []; dropT = 12;
  score = xp = time = kills = shake = 0; level = wave = 1; need = xpNeed(1); spawn = 1;
}

function show(title, text, buttons) {
  panel.innerHTML = "<h3></h3><p></p><div class='space-actions'></div>";
  panel.querySelector("h3").textContent = title;
  panel.querySelector("p").textContent = text;
  buttons.forEach(([label, action, cls, color]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls || "space-btn";
    if (color) b.style.borderColor = color;
    b.innerHTML = label; b.onclick = action;
    panel.lastChild.appendChild(b);
  });
  panel.hidden = false;
  if (state === "menu" || state === "pause") panel.querySelector("button").focus({ preventScroll: true });
  else box.focus({ preventScroll: true });
}
function resume() { state = "play"; panel.hidden = true; keys.clear(); box.focus({ preventScroll: true }); }
function start() { reset(); resume(); }
function menu() {
  state = "menu"; reset();
  show("SPACE SURVIVAL", "WASD / Arrow = gerak. Space = tembak. Esc = pause. Telefon: seret untuk gerak dan tembak. Best: " + best, [["Play", start]]);
}
function pause() {
  if (state !== "play") return;
  state = "pause"; drag = null;
  show("Paused", "Tekan Esc atau Resume.", [["Resume", resume], ["Restart", start], ["Main Menu", menu]]);
}
function gameOver() {
  state = "over";
  best = Math.max(best, score);
  try { localStorage.setItem("spaceSurvivalBest", best); } catch (e) {}
  show("Game Over", `Score ${score} · Level ${level} · Masa ${Math.floor(time)}s · Musuh ${kills} · Best ${best}`, [["Retry", start], ["Main Menu", menu]]);
}

const ELEMENTS = [
  { key: "fire", icon: "🔥", name: "Api", text: "Peluru membakar musuh", color: "#ff7a2f" },
  { key: "bolt", icon: "⚡", name: "Petir", text: "Kilat sambar musuh terdekat", color: "#ffe45c" },
  { key: "storm", icon: "🌪️", name: "Typhoon", text: "Pusaran sedut musuh dan peluru", color: "#62f0d0" }
];
function pickElement() {
  state = "upgrade"; drag = null;
  show("Level " + level + ": Skill Elemental", "Pilih satu. Ambil yang sama lagi untuk kuatkan.", ELEMENTS.map(s => [
    `<span>${s.icon}</span><strong>${s.name} ${player[s.key] + 1}</strong><small>${s.text}</small>`,
    () => { SFX("pick"); player[s.key]++; player.safe = 1; resume(); }, "space-card", s.color
  ]));
}

// Pilih 3 kad ikut berat rarity, tanpa kad berulang
function levelUp() {
  xp -= need; level++; need = xpNeed(level); SFX("level");
  if (SKILL_LEVELS.includes(level)) return pickElement();
  const pool = UPGRADES.filter(u => (taken[u.name] || 0) < u.max && (!u.can || u.can(player)));
  const cards = [];
  while (cards.length < 4 && pool.length) {
    let roll = Math.random() * pool.reduce((s, u) => s + RARITY[u.rarity].weight, 0);
    const i = pool.findIndex(u => (roll -= RARITY[u.rarity].weight) < 0);
    cards.push(pool.splice(Math.max(i, 0), 1)[0]);
  }
  if (!cards.length) return;
  state = "upgrade"; drag = null;
  show("Level " + level, "Pilih satu upgrade.", cards.map(u => [
    `${CARD_ART(u.name)}<strong>${u.name}</strong><em style="color:${RARITY[u.rarity].color}">${u.rarity}</em><small>${u.text}</small>`,
    () => { SFX("pick"); u.apply(player); taken[u.name] = (taken[u.name] || 0) + 1; player.safe = 1; resume(); },
    "space-card", RARITY[u.rarity].color
  ]));
}

function burst(x, y, color) {
  for (let i = 0; i < 14; i++) sparks.push({ x, y, color, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, life: 0.6 });
}
function spawnWave() {
  const types = ["basic"].concat(wave > 1 ? ["fast"] : [], wave > 2 ? ["tank"] : []);
  const type = types[Math.floor(Math.random() * types.length)], e = ENEMIES[type];
  const shape = Math.floor(Math.random() * 3); // 0 lurus, 1 pepenjuru, 2 bentuk V
  const count = type === "tank" ? 2 : Math.min(3 + Math.floor(wave / 2), 7);
  const mid = 130 + Math.random() * (H - 260);
  for (let i = 0; i < count; i++) {
    const side = i - (count - 1) / 2;
    const y = shape === 0 ? mid : mid + side * 34;
    const x = W + 40 + (shape === 2 ? Math.abs(side) : i) * 55;
    const hp = e.hp + Math.floor((wave - 1) / 3);
    enemies.push({ ...e, x, y: Math.max(e.r, Math.min(H - e.r, y)), hp, speed: e.speed * Math.min(1 + wave * 0.05, 1.8) });
  }
}

function hurt(e, amount) {
  if (e.hp <= 0) return;
  e.hp -= amount;
  if (e.hp > 0) return;
  score += e.score; xp += e.xp * (buff.xp > 0 ? 2 : 1); kills++; SFX("boom"); burst(e.x, e.y, e.color);
  if (e.boss) {
    for (let i = 0; i < 6; i++) burst(e.x + Math.random() * 100 - 50, e.y + Math.random() * 100 - 50, "#ffb347");
    boss = null; shots = []; shake = 20; bossAt = time + 50;
    player.lives = Math.min(MAX_LIVES, player.lives + 1);
    note = "BOSS DEFEATED! +1 nyawa"; noteT = 3;
  }
}
function hitPlayer() {
  if (player.safe > 0 || buff.shield > 0) return;
  SFX("hurt"); player.lives--; player.safe = 1.5; shake = 10; burst(player.x, player.y, "#E5E5E3");
}
function spawnBoss() {
  const n = ++bossNo, hp = 70 * n + 20 * (n - 1) * n;
  boss = { boss: true, x: W + 90, y: H / 2, r: 62, hp, max: hp, score: 500 * n, xp: 150 * n, color: "#ff4d6d", t: 0, cool: 2 };
  enemies.push(boss); SFX("boss"); note = "WARNING: BOSS " + n; noteT = 2.5; shake = 14;
}
function fireAt(angle) {
  const v = 170 + bossNo * 20;
  shots.push({ x: boss.x - 40, y: boss.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v });
}
function moveBoss(dt) {
  const b = boss;
  b.t += dt; b.x = Math.max(W - 150, b.x - 140 * dt);
  b.y = H / 2 + Math.sin(b.t * (b.hp < b.max * 0.66 ? 1.6 : 0.9)) * 170;
  if (b.x > W - 150 || (b.cool -= dt) > 0) return;
  const aim = Math.atan2(player.y - b.y, player.x - b.x + 40);
  const phase = b.hp > b.max * 0.66 ? 1 : b.hp > b.max * 0.33 ? 2 : 3;
  if (phase === 1) fireAt(aim);
  else for (let i = -2; i <= 2; i++) fireAt(aim + i * 0.22);
  if (phase === 3 && Math.random() < 0.4) for (let i = 0; i < 16; i++) fireAt(i * Math.PI / 8);
  b.cool = phase === 1 ? 1 : 1.3;
}
function skills(dt) {
  const p = player;
  enemies.forEach(e => { if (e.burn > 0) { e.burn -= dt; hurt(e, 1.5 * p.fire * dt); } });
  if (p.bolt && (boltT -= dt) <= 0) {
    enemies.filter(e => e.x < W).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
      .slice(0, 1 + p.bolt).forEach(e => { zaps.push({ x: e.x, y: e.y, life: 0.2 }); hurt(e, 3 * p.bolt); });
    boltT = Math.max(1, 3 - p.bolt * 0.4);
  }
  if (p.storm && (stormT -= dt) <= 0) {
    storms.push({ x: p.x, y: p.y, r: 50 + p.storm * 15 }); stormT = 7;
  }
  storms.forEach(s => {
    s.x += 190 * dt;
    enemies.forEach(e => {
      if (Math.hypot(e.x - s.x, e.y - s.y) > s.r + e.r) return;
      if (!e.boss) e.y += (s.y - e.y) * 3 * dt;
      hurt(e, 6 * p.storm * dt);
    });
    shots = shots.filter(b => Math.hypot(b.x - s.x, b.y - s.y) > s.r);
  });
  storms = storms.filter(s => s.x < W + 100);
  zaps.forEach(z => z.life -= dt); zaps = zaps.filter(z => z.life > 0);
}

function world(dt) {
  const next = THEMES[Math.floor(time / THEME_EVERY) % THEMES.length];
  if (next !== theme) { oldTheme = theme; theme = next; fade = 0; }
  fade = Math.min(1, fade + dt / 4);
  for (const k in buff) buff[k] -= dt;
  if ((dropT -= dt) <= 0) {
    const types = Object.keys(BOOSTS);
    items.push({ type: types[Math.floor(Math.random() * types.length)], x: W + 20, y: 80 + Math.random() * (H - 160), t: 0 });
    dropT = 18 + Math.random() * 8;
  }
  items.forEach(it => {
    it.t += dt; it.x -= 90 * dt;
    if (Math.hypot(it.x - player.x, it.y - player.y) < 32) {
      it.done = true; buff[it.type] = BOOSTS[it.type].time; burst(it.x, it.y, BOOSTS[it.type].color);
    }
  });
  items = items.filter(it => !it.done && it.x > -20);
}
// Campur warna lama dan baru supaya tukar tempat nampak lembut
function tone(key, alpha) {
  const a = oldTheme[key].split(","), b = theme[key].split(",");
  return `rgba(${a.map((v, i) => Math.round(+v + (b[i] - v) * fade))},${alpha})`;
}
function hills(color, alpha) {
  if (!color || alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha * 0.6; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20)
    ctx.lineTo(x, H - 55 - Math.sin((x + clock * 40) / 110) * 22 - Math.sin((x + clock * 40) / 47) * 9);
  ctx.lineTo(W, H); ctx.fill(); ctx.restore();
}
function ship(x, y, angle, size) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(size, size);
  shape("#ffb347", [[-16, -6], [-26 - Math.random() * 14, 0], [-16, 6]]);
  shape("#E5E5E3", [[24, 0], [-18, -17], [-10, 0], [-18, 17]]);
  shape("#D5575E", [[8, 0], [-7, -6], [-7, 6]]);
  ctx.restore();
}

function update(dt) {
  time += dt; wave = 1 + Math.floor(time / 25);
  const p = player, held = (...c) => c.some(k => keys.has(k)) ? 1 : 0;
  let dx = held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft");
  let dy = held("KeyS", "ArrowDown") - held("KeyW", "ArrowUp");
  const len = Math.hypot(dx, dy) || 1;
  p.x = Math.max(22, Math.min(W - 22, p.x + dx / len * p.speed * dt));
  p.y = Math.max(18, Math.min(H - 18, p.y + dy / len * p.speed * dt));
  p.cool -= dt; p.safe -= dt; shake = Math.max(0, shake - dt * 30);
  if ((keys.has("Space") || drag) && p.cool <= 0) {
    const guns = p.guns * (buff.double > 0 ? 2 : 1);
    for (let i = 0; i < guns; i++)
      SFX("shoot"), bullets.push({ x: p.x + 22, y: p.y + (i - (guns - 1) / 2) * 11, pierce: p.pierce, hit: new Set() });
    p.cool = p.delay;
  }
  noteT -= dt;
  if (!boss && time >= bossAt) spawnBoss();
  if (boss) moveBoss(dt);
  if (!boss && (spawn -= dt) <= 0) { spawnWave(); spawn = Math.max(1.3, 3 - wave * 0.18); }

  bullets.forEach(b => b.x += p.shot * dt);
  enemies.forEach(e => {
    if (!e.boss) e.x -= e.speed * dt;
    bullets.forEach(b => {
      if (b.done || e.hp <= 0 || b.hit.has(e) || Math.hypot(b.x - e.x, b.y - e.y) > e.r + 5) return;
      b.hit.add(e); if (p.fire) e.burn = 3;
      if (b.pierce-- <= 0) b.done = true;
      hurt(e, p.damage);
    });
    if (e.hp > 0 && p.safe <= 0 && Math.hypot(p.x - e.x, p.y - e.y) < e.r + 13) {
      if (!e.boss) e.hp = 0;
      hitPlayer();
    }
  });
  skills(dt);
  world(dt);
  shots.forEach(s => {
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (Math.hypot(s.x - p.x, s.y - p.y) < 15) { s.done = true; hitPlayer(); }
  });
  shots = shots.filter(s => !s.done && s.x > -10 && s.x < W + 10 && s.y > -10 && s.y < H + 10);
  bullets = bullets.filter(b => !b.done && b.x < W + 10);
  enemies = enemies.filter(e => e.hp > 0 && e.x > -e.r);
  sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; });
  sparks = sparks.filter(s => s.life > 0);
  if (p.lives <= 0) gameOver();
  else if (xp >= need) levelUp();
}

function shape(color, points) {
  ctx.fillStyle = ctx.shadowColor = color; ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.fill();
}
const rocks = Array.from({ length: 9 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 6 + Math.random() * 16, a: Math.random() * 6 }));
function circle(x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.fill();
}
function scenery() {
  [[tone("neb", 0.22), 0.2, 0.7, 9], [tone("fog", 0.16), 0.6, 0.15, 14]].forEach(([c, x, y, v]) => {
    const nx = ((x * W - clock * v) % (W + 600) + W + 600) % (W + 600) - 300;
    const g = ctx.createRadialGradient(nx, y * H, 0, nx, y * H, 300);
    g.addColorStop(0, c); g.addColorStop(1, "transparent");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  });
  const px = W + 150 - (clock * 6 + 400) % (W + 300);
  const g = ctx.createRadialGradient(px - 30, 80, 5, px, 110, 75);
  g.addColorStop(0, tone("planet", 1)); g.addColorStop(1, "#2a1020");
  circle(px, 110, 70, g);
  ctx.strokeStyle = "rgba(229,229,227,.35)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(px, 110, 115, 20, -0.25, 0, 7); ctx.stroke();
  rocks.forEach(r => {
    const x = ((r.x - clock * r.r * 3) % (W + 60) + W + 60) % (W + 60) - 30;
    ctx.save(); ctx.translate(x, r.y); ctx.rotate(r.a + clock * 0.4);
    ctx.globalAlpha = 0.5;
    shape("#4a4350", [[-r.r, -r.r / 3], [-r.r / 4, -r.r], [r.r, -r.r / 2], [r.r * 0.7, r.r * 0.7], [-r.r / 2, r.r]]);
    ctx.restore();
  });
  hills(oldTheme.ground, 1 - fade); hills(theme.ground, fade);
  const m = clock % 5;
  if (m < 0.6) { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(W - m * 900, 40 + m * 200, 70, 2); }
}
function drawRocket(dt) {
  launchT += dt;
  const k = Math.min(1, launchT / 3), turn = Math.max(0, (k - 0.6) / 0.4);
  const ease = 1 - Math.pow(1 - k, 2), speed = Math.sin(k * Math.PI);
  const x = player.x, y = H - 70 + (player.y - H + 70) * ease - speed * 90;
  ctx.fillStyle = tone("bg", 1); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#E5E5E3";
  stars.forEach(s => ctx.fillRect(s.x, (s.y + k * k * 1200 * s.z) % H, s.z * 2, 2 + speed * 40 * s.z));
  circle(W / 2, H + 560 + k * 500, 620, "#3a2450");
  for (let i = 1; i < 14; i++)
    circle(x + (Math.random() - 0.5) * i * 3, y + 30 + i * 11, (13 - i) * (1 - turn), "rgba(255,140,60,.5)");
  ship(x, y, -Math.PI / 2 * (1 - turn), 2.2 - 1.2 * turn);
  if (k >= 1) start();
}
function effects() {
  ctx.textAlign = "center"; ctx.font = "bold 14px Arial";
  items.forEach(it => {
    const b = BOOSTS[it.type];
    circle(it.x, it.y + Math.sin(it.t * 4) * 5, 16, b.color);
    ctx.fillStyle = "#121217"; ctx.fillText(b.icon, it.x, it.y + 5 + Math.sin(it.t * 4) * 5);
  });
  if (buff.shield > 0) { ctx.strokeStyle = "#7dff9b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(player.x, player.y, 30, 0, 7); ctx.stroke(); }
  ctx.textAlign = "right";
  Object.keys(BOOSTS).filter(k => buff[k] > 0).forEach((k, i) => {
    ctx.fillStyle = BOOSTS[k].color; ctx.fillText(`${BOOSTS[k].label} ${Math.ceil(buff[k])}s`, W - 16, 26 + i * 20);
  });
  if (fade < 1) {
    ctx.textAlign = "center"; ctx.globalAlpha = Math.sin(fade * Math.PI); ctx.fillStyle = "#fff";
    ctx.fillText("Memasuki " + theme.name, W / 2, H - 32); ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
  shots.forEach(s => { circle(s.x, s.y, 7, "#ff4d6d"); circle(s.x, s.y, 3, "#fff"); });
  enemies.forEach(e => { if (e.burn > 0) circle(e.x, e.y - e.r, 5 + Math.random() * 5, "#ff7a2f"); });
  storms.forEach(s => {
    ctx.strokeStyle = "#62f0d0"; ctx.lineWidth = 3;
    for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r * i / 4, clock * 9 + i, clock * 9 + i + 4); ctx.stroke(); }
  });
  zaps.forEach(z => {
    ctx.strokeStyle = "#ffe45c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(player.x, player.y);
    for (let i = 1; i < 6; i++) ctx.lineTo(player.x + (z.x - player.x) * i / 6 + Math.random() * 30 - 15, player.y + (z.y - player.y) * i / 6 + Math.random() * 30 - 15);
    ctx.lineTo(z.x, z.y); ctx.stroke();
  });
  if (boss) {
    ctx.fillStyle = "#303236"; ctx.fillRect(W / 2 - 200, 42, 400, 10);
    ctx.fillStyle = "#ff4d6d"; ctx.fillRect(W / 2 - 200, 42, 400 * Math.max(0, boss.hp / boss.max), 10);
    circle(boss.x, boss.y, 18 + Math.sin(boss.t * 6) * 4, "#ffd166");
  }
  if (noteT > 0) { ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 28px Arial"; ctx.fillText(note, W / 2, 90); ctx.textAlign = "left"; }
}

function draw(dt) {
  if (state === "launch") return drawRocket(dt);
  if (state === "play" || state === "menu") clock += dt;
  ctx.save();
  ctx.fillStyle = tone("bg", 1); ctx.fillRect(0, 0, W, H);
  const fog = ctx.createRadialGradient(W * 0.7, H * 0.4, 0, W * 0.7, H * 0.4, 420);
  fog.addColorStop(0, tone("fog", 0.25)); fog.addColorStop(1, "transparent");
  ctx.fillStyle = fog; ctx.fillRect(0, 0, W, H);
  scenery();
  ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  ctx.fillStyle = "#E5E5E3";
  stars.forEach(s => {
    if (state !== "pause" && state !== "upgrade") s.x = (s.x - s.z * 60 * dt + W) % W;
    ctx.globalAlpha = s.z * 0.6; ctx.fillRect(s.x, s.y, s.z * 2, s.z * 2);
  });
  ctx.globalAlpha = 1; ctx.shadowBlur = 12;
  bullets.forEach(b => { ctx.fillStyle = ctx.shadowColor = "#6ff3ff"; ctx.fillRect(b.x - 8, b.y - 2, 16, 4); });
  enemies.forEach(e => {
    shape(e.color, [[e.x - e.r, e.y], [e.x, e.y - e.r], [e.x + e.r, e.y - e.r / 2], [e.x + e.r / 2, e.y], [e.x + e.r, e.y + e.r / 2], [e.x, e.y + e.r]]);
    ctx.fillStyle = "#121217"; ctx.fillRect(e.x - e.r / 2, e.y - 3, 7, 6);
  });
  const p = player;
  if (state !== "over" && (p.safe <= 0 || Math.floor(p.safe * 10) % 2)) {
    ship(p.x, p.y, 0, 1);
  }
  sparks.forEach(s => { ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.color; ctx.fillRect(s.x, s.y, 4, 4); });
  effects();
  ctx.restore();
  if (state === "menu") return;
  ctx.fillStyle = "#E5E5E3"; ctx.font = "bold 18px Arial";
  ctx.fillText(`${"♥".repeat(Math.max(0, p.lives))}   Score ${score}   Lv ${level}   Wave ${wave}   ${Math.floor(time)}s`, 16, 28);
  ctx.fillStyle = "#303236"; ctx.fillRect(16, H - 18, W - 32, 7);
  ctx.fillStyle = "#D5575E"; ctx.fillRect(16, H - 18, (W - 32) * Math.min(1, xp / need), 7);
}

function loop(now) {
  const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
  last = now;
  if (state === "play") update(dt);
  if (!box.hidden) draw(dt);
  requestAnimationFrame(loop);
}

// ===== KAWALAN (listener dipasang sekali sahaja) =====
function openGame() {
  box.hidden = false; document.body.style.overflow = "hidden";
  reset(); panel.hidden = true; launchT = 0; state = "launch"; box.focus({ preventScroll: true });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) start();
}
document.getElementById("spaceClose").onclick = () => {
  location.href = "../../games.html";
};
canvas.addEventListener("click", () => { if (state === "launch" && launchT > 0.5) start(); });
addEventListener("keydown", e => {
  if (state === "launch" && (e.code === "Space" || e.code === "Escape")) { e.preventDefault(); start(); }
  else if (state === "play") {
    if (e.code === "Escape") pause();
    else if (/^(Key[WASD]|Arrow|Space)/.test(e.code)) { e.preventDefault(); keys.add(e.code); }
  } else if (state === "pause" && e.code === "Escape") resume();
});
addEventListener("keyup", e => keys.delete(e.code));
addEventListener("blur", pause);
new IntersectionObserver(([en]) => { if (en.intersectionRatio < 0.3) pause(); }, { threshold: 0.3 }).observe(box);
canvas.addEventListener("pointerdown", e => { if (state === "play") { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener("pointermove", e => {
  if (!drag || state !== "play") return;
  const k = W / canvas.getBoundingClientRect().width;
  player.x = Math.max(22, Math.min(W - 22, player.x + (e.clientX - drag.x) * k));
  player.y = Math.max(18, Math.min(H - 18, player.y + (e.clientY - drag.y) * k));
  drag = { x: e.clientX, y: e.clientY };
});
["pointerup", "pointercancel"].forEach(t => canvas.addEventListener(t, () => drag = null));
document.getElementById("spacePause").onclick = pause;
const full = document.getElementById("spaceFull");
if (!box.requestFullscreen) full.hidden = true;
full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen();

reset();
openGame();
requestAnimationFrame(loop);
})();