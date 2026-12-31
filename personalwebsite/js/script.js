document.addEventListener("DOMContentLoaded", function () {

    const starField = document.getElementById("homeStars");

    // CREATE COSMIC STARS

    if (starField) {

        for (let i = 0; i < 85; i++) {

            const star = document.createElement("span");

            star.className = "star";

            star.style.left = Math.random() * 100 + "%";
            star.style.top = Math.random() * 100 + "%";

            star.style.animationDelay =
                Math.random() * 5 + "s";

            star.style.animationDuration =
                (3 + Math.random() * 4) + "s";

            const size = Math.random() * 2 + 1;

            star.style.width = size + "px";
            star.style.height = size + "px";

            starField.appendChild(star);

        }

    }

});

/* ===== FEEDBACK PAGE ===== */
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("feedbackForm");
    const status = document.getElementById("formStatus");
    if (!form) return;

    const button = form.querySelector("button");

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (form.action.includes("YOUR_FORM_ID")) {
            // Formspree belum dipasang: hantar guna app email pelawat
            const data = new FormData(form);
            const isi = `Name: ${data.get("name")}\nEmail: ${data.get("email") || "-"}\nRating: ${data.get("rating")}/5\n\n${data.get("message")}`;
            location.href = "mailto:nurdanish969@gmail.com?subject=" + encodeURIComponent("Website feedback") + "&body=" + encodeURIComponent(isi);
            status.textContent = "Opening your email app. Press send there to deliver your feedback.";
            return;
        }

        button.disabled = true;
        status.textContent = "Sending...";

        try {
            const response = await fetch(form.action, {
                method: "POST",
                body: new FormData(form),
                headers: { Accept: "application/json" }
            });
            if (!response.ok) throw new Error("Request failed");
            form.reset();
            status.textContent = "Feedback sent. Thank you!";
        } catch (error) {
            status.textContent = "Feedback not sent. Check your connection and try again.";
        }

        button.disabled = false;
    });
});

/* ===== HIDUPKAN PAGE ===== */
document.addEventListener("DOMContentLoaded", function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const all = selector => document.querySelectorAll(selector);

    // Guna translate/scale supaya tak kacau transform asal dalam CSS
    function show(selector, from, delay, gap, time) {
        all(selector).forEach(function (el, i) {
            el.animate(
                [Object.assign({ opacity: 0 }, from), { opacity: getComputedStyle(el).opacity, translate: "0 0", scale: "1" }],
                { duration: time || 800, delay: delay + i * (gap || 0), easing: "cubic-bezier(.16,.8,.25,1)", fill: "backwards" }
            );
        });
    }

    // 1. Masuk dari intro (homepage.html#enter)
    if (location.hash === "#enter") {
        history.replaceState(null, "", location.pathname);

        show(".navbar", { translate: "0 -100%" }, 100);
        show(".hero .eyebrow, .hero h1, .hero-description, .hero-buttons, .hero-caption", { translate: "-60px 0" }, 450, 160);
        show(".planet, .planet-ring", { translate: "45vw -35vh", scale: "0.1" }, 300, 0, 1300);
        show(".planet-orbit", { scale: "0" }, 1400, 200, 900);
        show(".planet-moon, .planet-label", { scale: "0" }, 1900, 150);
        show(".info-item", { translate: "0 40px" }, 1500, 150);

        // Gelombang bila planet "mendarat"
        const area = document.querySelector(".planet-area");
        if (area) {
            const wave = document.createElement("div");
            wave.style.cssText = "position:absolute;width:230px;height:230px;border:2px solid var(--soft-red);border-radius:50%;pointer-events:none;opacity:0";
            area.appendChild(wave);
            wave.animate(
                [{ opacity: 1, scale: "1" }, { opacity: 0, scale: "3" }],
                { duration: 1000, delay: 1350, easing: "ease-out" }
            ).onfinish = () => wave.remove();
        }
    }

    // 2. Planet terapung perlahan
    all(".planet, .planet-moon").forEach(function (el, i) {
        el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-12px)" }],
            { duration: 3000 + i * 900, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
    });

    // 3. Bahagian bawah muncul bila scroll
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            entry.target.animate(
                [{ opacity: 0, translate: "0 50px" }, { opacity: 1, translate: "0 0" }],
                { duration: 800, easing: "ease-out" });
        });
    }, { threshold: 0.15 });
    all(".about-preview > *, .works-heading, .work-card").forEach(el => observer.observe(el));

    // 4. Tahi bintang sekali-sekala
    const sky = document.getElementById("homeStars");
    if (sky) setInterval(function () {
        const s = document.createElement("div");
        s.style.cssText = `position:absolute;width:120px;height:1px;rotate:145deg;left:${30 + Math.random() * 70}%;top:${Math.random() * 40}%;background:linear-gradient(90deg,transparent,#fff)`;
        sky.appendChild(s);
        s.animate([{ opacity: 0, translate: "0 0" }, { opacity: 0.8 }, { opacity: 0, translate: "-350px 245px" }],
            { duration: 1100 }).onfinish = () => s.remove();
    }, 3500);
});

/* ===== PLANET NAVIGATION (homepage) ===== */
document.addEventListener("DOMContentLoaded", function () {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // CSS bulan dimasukkan dari sini, jadi style.css tak perlu diubah
    const style = document.createElement("style");
    style.textContent = `
/* ===== PLANET NAVIGATION ===== */
.planet-moon, .planet-area .label-bottom { display: none; }
.moon-link { position: absolute; width: 0; height: 0; border: 0; background: none; color: var(--silver); cursor: pointer; }
.moon-link i { position: absolute; width: 30px; height: 30px; left: -15px; top: -15px; border-radius: 50%; background: radial-gradient(circle at 70% 65%, #6d6f72 0 12%, transparent 14%), radial-gradient(circle at 35% 30%, #e5e5e3, #8d8f92 45%, #35363a); box-shadow: 0 0 10px rgba(255,255,255,.2); }
.moon-link span { position: absolute; top: 19px; left: 0; translate: -50% 0; white-space: nowrap; font: bold 10px Arial, sans-serif; text-transform: uppercase; text-shadow: 0 1px 4px #000; }
.moon-link:hover span, .moon-link.selected span { color: var(--white); }
.moon-link.selected i, .moon-link:hover i { box-shadow: 0 0 0 3px var(--soft-red), 0 0 22px var(--soft-red); }
.moon-link:focus-visible i { outline: 2px solid var(--white); outline-offset: 5px; }
.warp-cover { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; background: radial-gradient(circle, #D5575E, #4A2028 55%, #151516); color: #fff; font-size: 32px; font-weight: bold; letter-spacing: 4px; text-transform: uppercase; }
.planet-area { user-select: none; }
`;
    document.head.appendChild(style);

    // Buka page baru selepas klik bulan: cahaya mengecil
    if (location.hash === "#warp") {
        history.replaceState(null, "", location.pathname);
        const cover = document.createElement("div");
        cover.className = "warp-cover";
        document.body.appendChild(cover);
        cover.animate([{ clipPath: "circle(150% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }],
            { duration: calm ? 1 : 800, easing: "ease-in-out", fill: "forwards" }).onfinish = () => cover.remove();
    }

    const area = document.querySelector(".planet-area");
    if (!area) return;
    const surface = area.querySelector(".planet-surface");

    // Nama bulan diambil dari menu (kecuali Home)
    const pages = [...document.querySelectorAll(".nav-links a:not([href='homepage.html'])")]
        .map(a => ({ name: a.textContent.trim(), href: a.getAttribute("href") }));
    if (!pages.length) return;

    const step = Math.PI * 2 / pages.length;
    const FRONT = Math.PI / 2;
    let index = 0, rotation = FRONT, last = 0, touchX = 0, busy = false;

    const moons = pages.map(function (page, i) {
        const moon = document.createElement("button");
        moon.type = "button";
        moon.className = "moon-link";
        moon.innerHTML = "<i></i><span></span>";
        moon.querySelector("span").textContent = page.name;
        moon.onclick = () => travel(moon, page);
        moon.onfocus = () => { if (moon.matches(":focus-visible")) turn(i - index); };
        area.appendChild(moon);
        return moon;
    });

    // index boleh naik terus, jadi orbit boleh pusing 360 tanpa henti
    // Bila user pilih, orbit automatik berhenti 4 saat
    let pauseUntil = 0, hover = false;
    function turn(n) { index += n; pauseUntil = Date.now() + 4000; }
    area.addEventListener("mouseover", e => { hover = !!e.target.closest(".moon-link"); });
    area.addEventListener("mouseleave", () => { hover = false; });

    function travel(moon, page) {
        if (busy) return;
        busy = true;
        const box = moon.querySelector("i").getBoundingClientRect();
        const at = `${box.left + box.width / 2}px ${box.top + box.height / 2}px`;
        const cover = document.createElement("div");
        cover.className = "warp-cover";
        cover.textContent = page.name;
        document.body.appendChild(cover);
        cover.animate([{ clipPath: `circle(0px at ${at})` }, { clipPath: `circle(150% at ${at})` }],
            { duration: calm ? 1 : 900, easing: "cubic-bezier(.7,0,.3,1)", fill: "forwards" })
            .onfinish = () => { location.href = page.href + "#warp"; };
    }

    area.addEventListener("wheel", function (e) {
        if (!e.deltaY) return;
        e.preventDefault();
        if (Date.now() - last < 350) return;
        last = Date.now();
        turn(Math.sign(e.deltaY));
    }, { passive: false });

    area.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
    area.addEventListener("touchend", e => {
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) turn(dx < 0 ? 1 : -1);
    });

    function orbit() {
        if (!calm && !hover && Date.now() > pauseUntil) {
            // Mengorbit sendiri, bulan paling depan jadi pilihan
            rotation += 0.004;
            index = Math.round((FRONT - rotation) / step);
        } else if (!hover) {
            rotation += (FRONT - index * step - rotation) * (calm ? 1 : 0.07);
        }
        const selected = ((index % pages.length) + pages.length) % pages.length;
        const tilt = -15 * Math.PI / 180;

        moons.forEach(function (moon, i) {
            const a = rotation + i * step;
            const x = Math.cos(a) * 205, y = Math.sin(a) * 105;
            const depth = (Math.sin(a) + 1) / 2; // 0 = belakang, 1 = depan
            moon.style.left = 220 + x * Math.cos(tilt) - y * Math.sin(tilt) + "px";
            moon.style.top = 220 + x * Math.sin(tilt) + y * Math.cos(tilt) + "px";
            moon.style.scale = 0.65 + depth * 0.55;
            moon.style.opacity = 0.5 + depth * 0.5;
            moon.style.zIndex = Math.sin(a) > 0 ? 5 : 1;
            moon.classList.toggle("selected", i === selected);
        });

        // Permukaan planet berpusing sekali dengan orbit
        if (surface) surface.style.rotate = rotation - FRONT + "rad";
        requestAnimationFrame(orbit);
    }
    orbit();
});

/* ===== HIDUPKAN SEMUA PAGE ===== */
document.addEventListener("DOMContentLoaded", function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = s => document.querySelectorAll(s);
    const rise = [{ opacity: 0, translate: "0 45px" }, { opacity: 1, translate: "0 0" }];

    // Tajuk masuk satu demi satu
    all(".about-hero-content > *, .works-hero-content > *, .gallery-hero-content > *, .games-hero-content > *, .feedback-intro > *, .contact-section > :not(.contact-grid), .contact-card")
        .forEach((el, i) => el.animate(rise, { duration: 750, delay: i * 130, easing: "ease-out", fill: "backwards" }));

    // Kandungan muncul bila scroll
    const seen = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        e.target.animate(rise, { duration: 800, easing: "ease-out" });
    }), { threshold: 0.12 });
    all(".profile-section > *, .education-card, .approach-card, .section-title, .work-category-item, .portfolio-card, .empty-work-card, .gallery-intro > *, .gallery-photo, .gallery-feature-card, .games-intro, .game-card, .development-content, .dev-window, .feedback-form, .about-next, .works-next, .gallery-ending, .games-ending")
        .forEach(el => seen.observe(el));

    // Hiasan terapung dan orbit berpusing
    all(".about-hero-decoration, .works-hero-visual, .gallery-hero-visual, .games-visual, .contact-card i")
        .forEach((el, i) => el.animate([{ translate: "0 0" }, { translate: "0 -14px" }],
            { duration: 2600 + i * 250, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }));
    all(".work-orbit, .gallery-orbit, .pixel-orbit").forEach((el, i) =>
        el.animate([{ rotate: "0deg" }, { rotate: (i % 2 ? -360 : 360) + "deg" }], { duration: 18000, iterations: Infinity }));

    // Baris "kod" menaip di page Games
    all(".dev-code-line").forEach((el, i) => {
        el.style.transformOrigin = "left";
        el.animate([{ scale: "0 1" }, { scale: "1 1", offset: 0.5 }, { scale: "1 1" }],
            { duration: 3500, delay: i * 250, iterations: Infinity, fill: "backwards" });
    });

    // Cahaya merah ikut mouse
    const glow = document.createElement("div");
    glow.style.cssText = "position:fixed;left:0;top:0;width:320px;height:320px;margin:-160px;border-radius:50%;pointer-events:none;z-index:1;opacity:0;transition:opacity .4s;background:radial-gradient(circle,rgba(var(--env,213,87,94),.14),transparent 70%)";
    document.body.appendChild(glow);
    addEventListener("pointermove", e => {
        glow.style.opacity = 1;
        glow.style.translate = `${e.clientX}px ${e.clientY}px`;
    });
});

/* ===== GARISAN MERAH IKUT PAGE SEMASA ===== */
document.addEventListener("DOMContentLoaded", function () {
    const nama = path => path.split("/").pop().replace(".html", "") || "index";
    const sekarang = nama(location.pathname);
    document.querySelectorAll(".nav-links a").forEach(function (link) {
        link.classList.toggle("active", nama(link.getAttribute("href")) === sekarang);
    });
});

/* ===== WARNA KAD GAME (ikut data-hue dalam HTML) ===== */
document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".game-card[data-hue]").forEach(function (card) {
        card.style.setProperty("--hue", card.dataset.hue);
    });
});
;
/* ===== BUNYI, TRANSITION & GAME WORLD ===== */
// BUNYI + TRANSITION. Semua bunyi dijana oleh browser, tak perlu fail audio.
(function () {
"use strict";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const arriving = location.hash; // #enter / #warp dah ada animasi sendiri
let vol = 0.7;
try { vol = Math.min(1, Math.max(0, parseFloat(localStorage.getItem("volume") ?? "0.7") || 0)); } catch (e) {}
const LEVEL = 0.34; // kekuatan bunyi latar
let ac, muted = true; // senyap sehingga pelawat hidupkan
try { muted = localStorage.getItem("sound") !== "on"; } catch (e) {}
// ===== ALAM SEMESTA: pilih pemandangan ikut nama halaman =====
const viewOf = url => url.split(/[?#]/)[0].split("/").pop().replace(".html", "") || "index";
const view = viewOf(location.pathname);
document.documentElement.dataset.view = view;

function audio() {
  const ready = ac && (ac.state === "running" || navigator.userActivation?.isActive);
  return !muted && ready ? ac : null;
}
function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || muted) return;
  ac = ac || new AC();
  if (ac.state !== "running") ac.resume().catch(() => {});
  setup(ac); ambient();
}
["pointerdown", "pointerup", "keydown", "click"].forEach(t => addEventListener(t, unlock, true));

// ===== BUNYI LATAR ANGKASA: [nada asas Hz, kecerahan Hz] =====
const HUM = { index: [55, 420], homepage: [65, 520], about: [49, 380], works: [73, 700], gallery: [82, 900], games: [62, 800], feedback: [58, 460], contact: [69, 640] };
let amb, retune, scape = view, timerFx;
function fade(g, v, t) {
  g.cancelScheduledValues(ac.currentTime);
  g.setValueAtTime(g.value, ac.currentTime);
  g.linearRampToValueAtTime(v, ac.currentTime + t);
}
// Ambience "tech playground": pad synth lembut, arpeggio digital, nadi bass
function ambient() {
  if (amb || muted || !ac) return;
  amb = ac.createGain(); amb.gain.value = 0; amb.connect(master);
  const low = ac.createBiquadFilter(); low.frequency.value = 2600; low.connect(amb);
  const echo = ac.createDelay(), back = ac.createGain();
  echo.delayTime.value = 0.39; back.gain.value = 0.32;
  echo.connect(back).connect(echo); echo.connect(low);
  const shift = { works: -2, about: -4, gallery: 3, games: 2, feedback: -5, contact: 5 }[view] || 0;
  const hz = n => 220 * Math.pow(2, (n + shift) / 12);
  const play = (f, t, len, v, type, attack, wet) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(low); if (wet) g.connect(echo);
    o.start(t); o.stop(t + len);
  };
  const CHORDS = [[3, 7, 10, 14], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]];
  const ARP = [0, 2, 1, 3, 2, 3, 1, 2];
  const STEP = 0.26; // ~115 BPM
  let step = 0, next = ac.currentTime + 0.1;
  clearInterval(window.ambTimer);
  window.ambTimer = setInterval(() => {
    if (ac.state !== "running") return;
    next = Math.max(next, ac.currentTime);
    while (next < ac.currentTime + 0.3) {
      const chord = CHORDS[Math.floor(step / 16) % 4], i = step % 16;
      if (i === 0) chord.forEach(n => play(hz(n), next, STEP * 18, 0.07, "triangle", 0.9));
      if (i % 4 === 0) play(hz(chord[0] - 12), next, 0.45, 0.16, "sine", 0.02);
      if (i % 2 === 0 || i % 8 === 3) play(hz(chord[ARP[i % 8]] + 12), next, 0.22, 0.05, "square", 0.008, true);
      step++; next += STEP;
    }
  }, 100);
  fade(amb.gain, LEVEL, 1.5);
  retune = (r, br) => low.frequency.setTargetAtTime(Math.max(1800, br), ac.currentTime, 0.6);
  happening();
}
// bunyi persekitaran sekali-sekala, ikut lokasi
const EVENTS = {
  works: () => [0, .45].forEach((w, i) => tone(880, 870, 1.4, .05 / (i + 1), "sine", w, .01, true)),
  about: () => noise(200, 900, 4, .14, 0, 2, "bandpass", true, 1),
  games: () => [392, 587, 784].forEach((n, i) => tone(n, n, .5, .035, "triangle", i * .16, .03, true)),
  feedback: () => [0, .12, .3].forEach(w => tone(1900, 1850, .05, .025, "sine", w, .005, true)),
  gallery: () => [1047, 1568].forEach((n, i) => tone(n, n, 2.5, .025, "sine", i * .3, .5, true)),
  contact: () => tone(520, 780, 1.6, .04, "sine", 0, .5, true),
  embers: () => crackle(0, 2.5, 25, 900, 4000, .08),
  rain: () => noise(3500, 2500, 6, .09, 0, 2, "bandpass", true, .7),
  snow: () => noise(500, 1500, 5, .12, 0, 2.5, "bandpass", true, 2),
  space: () => [1319, 1760, 2093].forEach((f, i) => tone(f, f, 0.12, 0.025, "sine", i * 0.09, 0.005, true))
};
function happening() {
  clearTimeout(timerFx);
  timerFx = setTimeout(() => { if (!muted && !document.hidden) (EVENTS[scape] || EVENTS.space)(); happening(); }, 5000 + Math.random() * 7000);
}
document.addEventListener("visibilitychange", () => { if (ac && !muted) document.hidden ? ac.suspend() : ac.resume(); });

// ===== ENJIN BUNYI =====
let bus, verb, white, master;
function setup(a) {
  if (bus) return;
  const comp = a.createDynamicsCompressor(); // elak bunyi pecah bila bertindih
  comp.threshold.value = -14; comp.ratio.value = 6;
  master = a.createGain(); master.gain.value = vol; master.connect(a.destination); comp.connect(master);
  bus = a.createGain(); bus.gain.value = 0.6; bus.connect(comp);
  const ir = a.createBuffer(2, a.sampleRate * 1.4, a.sampleRate); // gema angkasa
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  }
  const conv = a.createConvolver(); conv.buffer = ir;
  verb = a.createGain(); verb.gain.value = 0.35;
  verb.connect(conv).connect(comp);
  white = a.createBuffer(1, a.sampleRate * 4, a.sampleRate);
  const n = white.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
}

// sampul bunyi: naik (attack) kemudian pudar
function out(a, src, t, time, vol, attack, wet) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  src.connect(g); g.connect(bus);
  if (wet) g.connect(verb);
}

// nada: frekuensi mula -> akhir, tempoh, kekuatan, gelombang, lengah, attack, gema
function tone(from, to, time, vol, type, wait, attack, wet) {
  const a = audio(); if (!a) return; setup(a);
  const t = a.currentTime + (wait || 0), o = a.createOscillator();
  o.type = type || "sine";
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + time);
  out(a, o, t, time, vol, attack || 0.006, wet);
  o.start(t); o.stop(t + time);
}

// noise ditapis: angin, api, batu, letupan
function noise(from, to, time, vol, wait, attack, type, wet, q) {
  const a = audio(); if (!a) return; setup(a);
  const t = a.currentTime + (wait || 0);
  const s = a.createBufferSource(), f = a.createBiquadFilter();
  s.buffer = white; s.loop = true;
  f.type = type || "lowpass"; f.Q.value = q || 0.8;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + time);
  s.connect(f);
  out(a, f, t, time, vol, attack || time * 0.3, wet);
  s.start(t, Math.random() * 3); s.stop(t + time);
}

// letusan kecil rawak: batu berlaga / api berkeretak
function crackle(start, time, count, low, high, vol) {
  for (let i = 0; i < count; i++) {
    const f = low + Math.random() * (high - low);
    noise(f, f * 0.6, 0.02 + Math.random() * 0.06, vol * (0.4 + Math.random() * 0.6),
      start + Math.random() * time, 0.003, "bandpass", false, 2);
  }
}

const sfx = {
  hover: () => { tone(1500, 1900, 0.09, 0.05, "sine", 0, 0.01, true); },
  click: () => {
    tone(420, 180, 0.11, 0.22, "triangle");
    tone(1300, 1700, 0.16, 0.07, "sine", 0.02, 0.008, true);
  },
  orbit: () => {
    noise(300, 1800, 0.4, 0.3, 0, 0.18, "bandpass", true, 1.5);
    tone(220, 330, 0.35, 0.05, "sine", 0, 0.12, true);
  },
  page: () => {
    noise(250, 3500, 0.5, 0.45, 0, 0.3, "bandpass", true, 1.2);
    tone(90, 220, 0.45, 0.14, "sine", 0, 0.25);
    tone(880, 1320, 0.4, 0.04, "sine", 0.1, 0.1, true);
  },
  reveal: () => [784, 1175].forEach((n, i) => tone(n, n, 0.5, 0.04, "sine", i * 0.07, 0.02, true)),
  good: () => [523, 659, 784, 1047].forEach((n, i) => tone(n, n, 0.5, 0.12, "triangle", i * 0.09, 0.01, true)),
  bad: () => [220, 165].forEach((n, i) => tone(n, n * 0.9, 0.22, 0.18, "square", i * 0.16)),
  // ikut masa animasi meteor dalam intro.js (saat selepas klik)
  intro: () => {
    // 0s: UI pecah jadi batu
    noise(2500, 200, 0.7, 0.35, 0, 0.01, "lowpass", true);
    crackle(0, 1.0, 40, 700, 3500, 0.35);
    // 0.4s: batu pusing ke tengah
    noise(150, 1200, 2.0, 0.3, 0.4, 1.5, "bandpass", true, 1.5);
    // 1.8s - 2.4s: bercantum jadi meteor
    crackle(1.6, 0.8, 30, 200, 1200, 0.5);
    tone(110, 45, 0.6, 0.5, "sine", 2.35, 0.01, true);
    // 3.4s: api menyala
    noise(200, 900, 0.8, 0.5, 3.35, 0.1, "lowpass", true);
    noise(120, 700, 2.8, 0.55, 3.4, 2.4);            // gemuruh api
    noise(900, 2600, 2.7, 0.14, 3.5, 2.2, "bandpass"); // desir api
    crackle(3.4, 2.6, 110, 1200, 6000, 0.22);
    // 4.2s: meteor pecut
    tone(55, 240, 1.9, 0.12, "sawtooth", 4.2, 1.6);
    noise(400, 5000, 1.5, 0.35, 4.6, 1.4, "bandpass", false, 2);
    // 6.1s: letupan
    noise(8000, 90, 1.7, 0.65, 6.1, 0.008, "lowpass", true);
    tone(150, 28, 1.6, 0.65, "sine", 6.1, 0.008);
    tone(80, 35, 1.2, 0.3, "square", 6.1, 0.008);
    crackle(6.15, 1.1, 60, 400, 4000, 0.3);          // serpihan
    [6.1, 6.28].forEach(w => noise(3000, 300, 0.7, 0.3, w, 0.05, "bandpass", true)); // gelombang
  }
};

const style = document.createElement("style");
style.textContent = `
.sound-btn { position: fixed; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); z-index: 350; padding: 9px 14px; border-radius: 22px; border: 1px solid rgba(213,87,94,.6); background: #252629; color: #E5E5E3; font-size: 14px; cursor: pointer; }
`;
document.head.appendChild(style);

const mute = document.createElement("button");
mute.type = "button"; mute.className = "sound-btn";
function label() {
  mute.textContent = muted ? "🔇 Sound off" : "🔊 Sound on";
  mute.setAttribute("aria-pressed", String(!muted));
}
mute.onclick = () => {
  muted = !muted; label();
  try { localStorage.setItem("sound", muted ? "off" : "on"); } catch (e) {}
  if (!muted) { unlock(); if (master) fade(master.gain, vol, 0.4); sfx.click(); }
  else if (ac && master) { fade(master.gain, 0, 0.4); setTimeout(() => { if (muted) ac.suspend(); }, 500); }
};
label();
const panel = document.createElement("div"); panel.className = "sound-panel";
const slider = document.createElement("input");
Object.assign(slider, { type: "range", min: 0, max: 1, step: 0.05, value: vol });
slider.setAttribute("aria-label", "Volume");
slider.oninput = () => {
  vol = +slider.value;
  try { localStorage.setItem("volume", vol); } catch (e) {}
  if (master && !muted) fade(master.gain, vol, 0.1);
};
panel.append(slider, mute);
document.body.appendChild(panel);

const HOT = "a, button, .rating span"; // bunyi hover hanya pada benda yang boleh diklik
document.addEventListener("pointerover", e => {
  const el = e.target.closest(HOT);
  if (el && e.pointerType === "mouse" && !el.contains(e.relatedTarget)) sfx.hover();
});

// capture: bunyi dimainkan sebelum script lain bertindak
let introDone = false;
function startIntro() { if (!introDone && !calm) { introDone = true; sfx.intro(); } }
document.addEventListener("click", e => {
  if (e.target.closest("#enterButton")) startIntro();
  else if (e.target.closest("a, button:not(.moon-link), .rating label") && !e.target.closest(".sound-panel")) sfx.click();
}, true);
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && document.getElementById("enterButton") && !e.target.closest?.(".sound-panel")) startIntro();
}, true);

// Orbit planet (scroll / swipe)
let last = 0, x = 0;
const area = document.querySelector(".planet-area");
if (area) {
  area.addEventListener("wheel", () => { if (Date.now() - last > 350) { last = Date.now(); sfx.orbit(); } }, { passive: true });
  area.addEventListener("touchstart", e => { x = e.touches[0].clientX; }, { passive: true });
  area.addEventListener("touchend", e => { if (Math.abs(e.changedTouches[0].clientX - x) > 40) sfx.orbit(); });
}

// Bahagian muncul masa scroll
const seen = new IntersectionObserver(list => list.forEach(en => {
  if (!en.isIntersecting) return;
  seen.unobserve(en.target);
  if (scrollY > 0) sfx.reveal();
}), { threshold: 0.4 });
document.querySelectorAll("main section h2").forEach(h => seen.observe(h));

// Borang feedback: bunyi berjaya / gagal
const status = document.getElementById("formStatus");
if (status) new MutationObserver(() => {
  const t = status.textContent;
  if (/thank/i.test(t)) sfx.good(); else if (/not|n't/i.test(t)) sfx.bad();
}).observe(status, { childList: true });
// ===== PERJALANAN SINEMATIK =====
// Satu pelukis untuk latar setiap halaman DAN transition, jadi sambungannya licin
const PAGES = ["index", "homepage", "about", "works", "gallery", "games", "feedback", "contact"];
// [langit atas, langit bawah, nebula A, nebula B, cahaya, bayang, aksen]
const PAL = {
  index: ["#0b0c16", "#1d1522", "#6b3a5a", "#2f4a6e", "#d9a27a", "#3a2330", "#d9a27a"],
  homepage: ["#0e1118", "#231a1c", "#8a4a2e", "#2d4f63", "#d07a55", "#35140f", "#e08a62"],
  about: ["#171a2e", "#6a3b34", "#a0584a", "#47558a", "#e6b088", "#4a2420", "#e6a57a"],
  works: ["#0a1119", "#1c2c3c", "#2c5878", "#4a4f6a", "#a8c4da", "#26384a", "#7fb4d8"],
  gallery: ["#100c1e", "#33224a", "#6a4aa0", "#a05a8a", "#d9c8ee", "#3c2c5c", "#b99ae0"],
  games: ["#0d0b1a", "#2a1440", "#8a2f7a", "#1f6f7a", "#58d0c8", "#2a1238", "#d565b8"],
  feedback: ["#071112", "#132a2a", "#2a6a5c", "#2a4a66", "#9ad8c4", "#163432", "#6cc4aa"],
  contact: ["#0f1224", "#3a2a34", "#3c4a8a", "#8a6038", "#f0c078", "#2a2438", "#e8b05a"]
};
const K = 1.08; // lapisan lebih besar sikit supaya parallax tak nampak tepi

// layer: 0 = jauh (langit), 1 = lokasi, 2 = dekat (debu, batu)
function paint(c, name, W, H, layer, isBg) {
  const [top, bottom, nebA, nebB, light, dark, accent] = PAL[name];
  const u = Math.min(W, H) / 700, fx = W * (W < 760 ? 0.7 : 0.76), fy = H * 0.46;
  let seed = 7 + PAGES.indexOf(name) * 97 + layer * 13; // rawak tetap: sama setiap kali
  const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dot = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fillStyle = fill; c.fill(); };
  const soft = (x, y, r, col, alpha, squash) => {
    c.save(); c.translate(x, y); c.scale(1, squash || 1); c.globalAlpha = alpha;
    const p = c.createRadialGradient(0, 0, 0, 0, 0, r); p.addColorStop(0, col); p.addColorStop(1, col + "00");
    c.fillStyle = p; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
  };
  const rock = (x, y, r) => {
    const p = c.createLinearGradient(x - r, y - r, x + r, y + r);
    p.addColorStop(0, light); p.addColorStop(0.45, dark); p.addColorStop(1, "#07070c");
    c.beginPath(); for (let i = 0; i < 9; i++) { const d = r * (0.65 + R() * 0.45); c.lineTo(x + Math.cos(i * 0.698) * d, y + Math.sin(i * 0.698) * d); }
    c.closePath(); c.fillStyle = p; c.fill();
    for (let i = 0; i < 3; i++) dot(x + (R() - 0.5) * r, y + (R() - 0.5) * r, r * (0.07 + R() * 0.12), "rgba(0,0,0,.35)");
  };
  if (layer === 0) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) soft(W * (0.25 + R() * 0.75), H * (R() * 0.65), (80 + R() * 220) * u, i % 2 ? nebA : nebB, 0.1 + R() * 0.16, 0.45 + R() * 0.4);
    for (let i = 0; i < 6; i++) soft(W * (0.35 + R() * 0.6), H * (0.1 + R() * 0.5), (40 + R() * 90) * u, "#05050a", 0.35, 0.35); // debu gelap
    const n = name === "feedback" ? 60 : 240;
    for (let i = 0; i < n; i++) { const d = R(); dot(R() * W, R() * H, 0.3 + d * d * 1.1, ["#e8e6f0", "#bcd0ff", "#ffe2bd"][i % 3]); }
    for (let i = 0; i < 90; i++) { const r = R() * R() * 90 * u, q = R() * 6.283; dot(W * 0.58 + Math.cos(q) * r, H * 0.17 + Math.sin(q) * r * 0.5, 0.3 + R() * 0.7, "rgba(225,230,255,.7)"); } // gugusan
    c.save(); c.translate(W * 0.32, H * 0.14); c.rotate(-0.5); // galaksi jauh
    soft(0, 0, 70 * u, light, 0.4, 0.28);
    for (let i = 0; i < 140; i++) { const t = R() * 6, r = t * 10 * u, q = t + (i % 2) * Math.PI; dot(Math.cos(q) * r + R() * 5 * u, Math.sin(q) * r * 0.3 + R() * 3 * u, 0.6, "rgba(230,225,245,.45)"); }
    c.restore();
    return;
  }
  if (layer === 2) {
    for (let i = 0; i < 70; i++) dot(R() * W, R() * H, 0.5 + R() * 1.3, `rgba(225,220,235,${0.08 + R() * 0.22})`);
    if (name !== "feedback") for (let i = 0; i < 9; i++) rock(i % 3 ? W * (0.8 + R() * 0.2) : W * R() * 0.1, H * (0.55 + R() * 0.45), (4 + R() * R() * 22) * u);
    return;
  }
  const shade = (x, y, w, h) => { const p = c.createLinearGradient(x, y, x + w, y + h); p.addColorStop(0, "rgba(255,255,255,.14)"); p.addColorStop(0.45, "rgba(255,255,255,0)"); p.addColorStop(1, "rgba(0,0,0,.4)"); c.fillStyle = p; c.fillRect(x, y, w, h); };
  const box = (x, y, w, h, fill, line) => { c.fillStyle = fill; c.fillRect(x, y, w, h); shade(x, y, w, h); if (line) { c.strokeStyle = line; c.lineWidth = 1; c.strokeRect(x, y, w, h); } };
  const oval = (x, y, rx, ry, rot, line, w) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.283); c.strokeStyle = line; c.lineWidth = w || 1; c.stroke(); };
  const disc = (x, y, r, a, b) => { const p = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); p.addColorStop(0, a); p.addColorStop(1, b); dot(x, y, r, p); };
  const planet = (x, y, r, a, b) => { // jalur awan, kawah, bayang malam
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.clip(); c.fillStyle = a; c.fillRect(x - r, y - r, r * 2, r * 2);
    for (let i = 0; i < 40; i++) { c.globalAlpha = 0.08 + R() * 0.22; c.beginPath(); c.ellipse(x + (R() - 0.5) * r * 2, y + (R() - 0.5) * r * 2, r * (0.15 + R() * 0.8), r * (0.015 + R() * 0.1), -0.25, 0, 6.283); c.fillStyle = i % 3 ? b : "#f3d9c0"; c.fill(); }
    c.globalAlpha = 1;
    for (let i = 0; i < 28; i++) { const px = x + (R() - 0.5) * r * 1.8, py = y + (R() - 0.5) * r * 1.8, s = r * (0.01 + R() * R() * 0.11); dot(px + s * 0.2, py + s * 0.2, s, "rgba(255,225,200,.22)"); dot(px, py, s, "rgba(30,8,8,.42)"); }
    const p = c.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.2, x - r * 0.2, y - r * 0.2, r * 1.45);
    p.addColorStop(0, "rgba(3,4,12,0)"); p.addColorStop(1, "rgba(3,4,12,.92)"); c.fillStyle = p; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
    oval(x, y, r * 1.02, r * 1.02, 0, a + "55", 3);
  };
  const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); };
  const land = (top, amp, fill, seed) => {
    const pts = [[-W, H * 2]]; for (let i = -12; i <= 36; i++) pts.push([W * i / 24, H * top + Math.sin(i * 1.15 + seed) * amp * H + (R() - 0.5) * amp * H * 0.8]);
    pts.push([W * 2, H * 2]); poly(pts, fill);
    c.save(); c.clip(); // tekstur batu-batan
    for (let i = 0; i < 260; i++) { c.fillStyle = i % 3 ? "rgba(0,0,0,.28)" : "rgba(255,200,170,.09)"; c.fillRect(R() * W, H * (top - amp) + R() * H * 0.25, 2 + R() * 14 * u, 1 + R() * 2); }
    c.restore();
  };
  if (name === "index" || (name === "homepage" && !isBg)) {
    const r = (name === "index" ? 70 : 150) * u;
    const px = name === "index" ? W * 0.87 : fx, py = name === "index" ? H * 0.23 : fy;
    planet(px, py, r, light, dark); oval(px, py, r * 1.7, r * 0.42, -0.4, accent + "88", 2);
  } else if (name === "homepage") {
    disc(W * 0.1, H * 0.82, 26 * u, "#7fa3b5", "#14222c");
  } else if (name === "about") {
    disc(fx, H * 0.2, 55 * u, "#ffd9a8", "#b4604a");
    c.beginPath(); c.arc(W / 2, H * 0.62 + W * 1.4, W * 1.4, 0, 6.283); c.fillStyle = dark; c.fill(); c.strokeStyle = accent + "77"; c.lineWidth = 2; c.stroke();
    land(0.74, 0.05, "#43222a", 1); land(0.83, 0.035, "#2c1822", 4); land(0.93, 0.02, "#170e18", 2);
  } else if (name === "works") {
    [260, 190].forEach(r => oval(fx, fy, r * u, r * 0.32 * u, -0.2, "rgba(150,170,190,.35)", 6 * u));
    box(fx - 8 * u, fy - 230 * u, 16 * u, 460 * u, "#2b323d", "#56616f");
    box(fx - 55 * u, fy - 75 * u, 110 * u, 150 * u, "#242a34", "#66727f");
    [-190, 110].forEach(x => [-150, 120].forEach(y => box(fx + x * u, fy + y * u, 80 * u, 34 * u, "#1c2836", "#4d6178")));
    for (let i = 0; i < 12; i++) box(fx - 36 * u + (i % 3) * 30 * u, fy - 52 * u + Math.floor(i / 3) * 30 * u, 12 * u, 8 * u, i % 5 ? light : "#f0b56a");
  } else if (name === "gallery") {
    c.save(); c.translate(fx, H * 0.2); c.rotate(-0.3); [260, 180, 90].forEach((r, i) => oval(0, 0, r * u, r * 0.22 * u, 0, `rgba(180,140,200,${0.1 + i * 0.1})`, 8 * u)); disc(0, 0, 18 * u, "#f0dce6", "#6b4a70"); c.restore();
    const y = H * 0.74;
    c.beginPath(); c.arc(fx, y, 150 * u, Math.PI, 0); c.fillStyle = "#2a2233"; c.fill(); c.strokeStyle = "#6e5a7e"; c.stroke();
    poly([[fx - 22 * u, y - 149 * u], [fx + 22 * u, y - 149 * u], [fx + 14 * u, y], [fx - 14 * u, y]], "#0f0c15");
    box(fx - 165 * u, y, 330 * u, 60 * u, "#211b29", "#4d4059"); land(0.83, 0.03, "#141019", 3);
  } else if (name === "games") {
    const y = H * 0.68;
    c.strokeStyle = "rgba(80,200,195,.25)"; c.lineWidth = 1; c.beginPath();
    for (let i = -12; i <= 12; i++) { c.moveTo(fx + i * 18 * u, y); c.lineTo(fx + i * 190 * u, H * 1.4); }
    for (let i = 1; i < 9; i++) { const k = y + i * i * 6 * u; c.moveTo(-W, k); c.lineTo(W * 2, k); }
    c.stroke();
    [[-230, 70], [-75, 150], [120, 90]].forEach(([x, w], i) => box(fx + x * u, y - (i === 1 ? 250 : 190) * u, w * 1.3 * u, (i === 1 ? 130 : 95) * u, "#22152a", i === 1 ? light : accent));
    [-280, 260].forEach(x => box(fx + x * u, y - 290 * u, 12 * u, 290 * u, "#2c1b30", "#8a4a6a"));
  } else if (name === "feedback") {
    c.strokeStyle = "rgba(130,190,190,.07)"; c.beginPath();
    for (let y = 0; y < H; y += 6) { c.moveTo(-W, y); c.lineTo(W * 2, y); } c.stroke();
    box(fx - 190 * u, fy - 200 * u, 380 * u, 400 * u, "rgba(20,34,36,.6)", "#3d6466");
    for (let i = 0; i < 14; i++) box(fx - 165 * u, fy - 170 * u + i * 25 * u, (90 + (i * 97) % 230) * u, 5 * u, i % 6 === 2 ? "rgba(232,196,120,.6)" : "rgba(154,216,196,.28)");
  } else {
    [90, 160, 240].forEach(r => oval(fx, fy - 90 * u, r * u, r * u, 0, "rgba(232,176,90,.16)"));
    land(0.84, 0.02, "#18131a", 5);
    poly([[fx - 40 * u, H * 0.86], [fx - 5 * u, fy], [fx + 5 * u, fy], [fx + 40 * u, H * 0.86]], "#2d2835");
    c.beginPath(); c.ellipse(fx, fy - 40 * u, 110 * u, 80 * u, -0.5, 0.15, Math.PI - 0.15); c.fillStyle = "#4a3f52"; c.fill();
    c.strokeStyle = "#9a8aa4"; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - 90 * u); c.stroke(); disc(fx, fy - 90 * u, 7 * u, "#ffe2ad", "#c9782f");
  }
  if (name === "gallery" || name === "games") soft(fx, H * 0.84, 230 * u, light, 0.2, 0.18); // pantulan lantai
  if (name === "works" || name === "feedback") poly([[fx - 50 * u, fy - 190 * u], [fx - 15 * u, fy - 190 * u], [fx - 110 * u, fy + 140 * u], [fx - 145 * u, fy + 140 * u]], "rgba(220,240,255,.045)"); // pantulan kaca
  if (name !== "index") soft(W * 0.6, H * 1.02, W * 0.7, nebA, 0.22, 0.3); // jerebu
}

function makeCanvas(cls, parent, k) {
  const el = document.createElement("canvas"), W = innerWidth, H = innerHeight;
  el.className = cls; el.width = W * (k || 1); el.height = H * (k || 1); el.setAttribute("aria-hidden", "true");
  if (parent) parent.appendChild(el);
  return { el, c: el.getContext("2d"), W, H };
}

// latar halaman: tiga lapisan, dilukis sekali, digerakkan oleh CSS
const host = document.querySelector(".space-background, .intro-screen");
let layers = [];
function background() {
  if (!host || !PAGES.includes(view)) return;
  layers.forEach(l => l.el.remove());
  layers = [0, 1, 2].map(i => {
    const l = makeCanvas("bg-scene bg-layer-" + i, host, K);
    l.c.scale(K, K); paint(l.c, view, l.W, l.H, i, true); return l;
  });
}
background();
let timer, size = innerWidth;
addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { if (innerWidth !== size || !matchMedia("(pointer: coarse)").matches) { size = innerWidth; background(); } }, 250); });
let px = 0, py = 0;
function parallax() {
  layers.forEach((l, i) => { const d = [3, 9, 18][i]; l.el.style.translate = `${-px * d}px ${-py * d - Math.min(scrollY * 0.01 * (i + 1), 8 * (i + 1))}px`; });
}
if (!calm) {
  addEventListener("scroll", parallax, { passive: true });
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; parallax(); }, { passive: true });
}

const ease = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
function animate(ms, step, done) {
  const start = performance.now();
  (function tick(now) {
    const p = Math.min(1, Math.max(0, (now - start) / ms));
    step(p);
    if (p < 1) requestAnimationFrame(tick); else if (done) done();
  })(start);
}

let busy = false;
// gabungkan tiga lapisan jadi satu gambar untuk transition
function snapshot(name) {
  const s = makeCanvas("", null), t = makeCanvas("", null);
  [0, 1, 2].forEach(i => { t.c.clearRect(0, 0, t.W, t.H); paint(t.c, name, t.W, t.H, i, false); s.c.drawImage(t.el, 0, 0); });
  return s.el;
}
function put(c, img, W, H, z, alpha) {
  const fx = W * (W < 760 ? 0.7 : 0.76), fy = H * 0.46;
  c.save(); c.globalAlpha = alpha; c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy);
  c.drawImage(img, -W * (K - 1) / 2, -H * (K - 1) / 2, W * K, H * K); c.restore();
}
function travel(url) {
  if (busy) return;
  const to = viewOf(url);
  if (calm || !PAGES.includes(to) || !PAGES.includes(view)) { location.href = url; return; }
  busy = true; sfx.page();
  if (amb) fade(amb.gain, 0.02, 0.32);
  const from = snapshot(view), dest = snapshot(to);
  const { c, W, H, el } = makeCanvas("travel-canvas", document.body);
  animate(320, p => {
    const e = ease(p);
    el.style.opacity = Math.min(1, p * 3);
    put(c, from, W, H, 1 + e * 0.7, 1);
    put(c, dest, W, H, 1.25 - 0.25 * e, e);
  });
  try { sessionStorage.setItem("travel", to); } catch (e) {}
  setTimeout(() => { location.href = url; }, 330);
}
// muat halaman lebih awal bila pautan disentuh / dihalakan
const fetched = new Set();
["pointerover", "touchstart", "focusin"].forEach(t => document.addEventListener(t, e => {
  const a = e.target.closest?.("a[href]");
  if (!a || a.origin !== location.origin || !sameFolder(a) || !PAGES.includes(viewOf(a.href)) || viewOf(a.href) === view || fetched.has(a.pathname)) return;
  fetched.add(a.pathname);
  const l = document.createElement("link"); l.rel = "prefetch"; l.href = a.pathname; document.head.appendChild(l);
}, { passive: true }));

// ketibaan: pudar terus, halaman boleh diklik serta-merta
let from = "";
try { from = sessionStorage.getItem("travel"); sessionStorage.removeItem("travel"); } catch (e) {}
if (from === view && !calm && !arriving) {
  const dest = snapshot(view), { c, W, H, el } = makeCanvas("travel-canvas", document.body);
  put(c, dest, W, H, 1, 1);
  animate(380, p => { put(c, dest, W, H, 1 + ease(p) * 0.05, 1); el.style.opacity = 1 - ease(p); }, () => el.remove());
}
if (!muted) { try { unlock(); } catch (e) {} } // sambung bunyi jika browser benarkan
addEventListener("pageshow", e => { if (!e.persisted) return; busy = false; document.querySelectorAll(".travel-canvas").forEach(x => x.remove()); if (amb) fade(amb.gain, LEVEL, 1); });

// menu dan pautan
// halaman utama sahaja: games/game1/index.html bukan "index" laman ini
const folder = path => path.replace(/[^/]*$/, "");
const sameFolder = a => folder(a.pathname) === folder(location.pathname);
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === "_blank") return;
  const href = a.getAttribute("href");
  if (/^(#|[a-z]+:)/i.test(href) || !/\.html(#.*)?$/.test(href) || !PAGES.includes(viewOf(a.href)) || !sameFolder(a)) return;
  e.preventDefault();
  if (viewOf(a.href) !== view) travel(a.href);
  else scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
});
// bulan di homepage: guna perjalanan yang sama, bukan warp lama dalam script.js
document.addEventListener("click", e => {
  const moon = e.target.closest(".moon-link");
  if (!moon) return;
  e.stopPropagation();
  const n = moon.textContent.trim().toLowerCase();
  travel(n === "intro" ? "index.html" : n === "home" ? "homepage.html" : n + ".html");
}, true);

// ===== DESTINASI GAME: semua kandungan dibaca dari .game-card sedia ada =====
if (view === "games") {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const world = el("dialog", "world");
  document.body.appendChild(world);
  let opener, closing = false;

  function open(card, x, y) {
    const title = (card.querySelector("h2, h3, h4")?.textContent || card.dataset.title || "Game").trim();
    const hue = card.dataset.hue || [...title].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 360, 7);
    const kind = card.dataset.fx || "space";
    world.className = "world fx-" + kind;
    world.style.setProperty("--h", hue);
    world.style.setProperty("--x", x + "px"); world.style.setProperty("--y", y + "px");
    world.setAttribute("aria-label", title);
    const sky = el("div", "world-sky"); sky.setAttribute("aria-hidden", "true");
    if (!calm) for (let i = 0; i < 36; i++) {
      const p = el("i"); p.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${-Math.random() * 12}s;animation-duration:${6 + Math.random() * 8}s`;
      sky.appendChild(p);
    }
    const back = el("button", "world-back", "← Back to the gaming base"); back.type = "button"; back.onclick = leave;
    const body = el("article", "world-body");
    body.appendChild(el("h2", "", title));
    const shots = el("div", "world-shots");
    if (!card.dataset.shots) card.querySelectorAll("img").forEach(img => { const c = new Image(); c.src = img.currentSrc || img.src; c.alt = img.alt; shots.appendChild(c); });
    (card.dataset.shots || "").split(",").map(v => v.trim()).filter(Boolean).forEach(src => { const c = new Image(); c.src = src; c.alt = title + " screenshot"; shots.appendChild(c); });
    if (shots.children.length) body.appendChild(shots);
    card.querySelectorAll("p").forEach(p => body.appendChild(el("p", "", p.textContent)));
    if (card.dataset.experience) body.append(el("h3", "", "My experience"), el("p", "", card.dataset.experience));
    const links = el("div", "world-links");
    [...(card.matches("a[href]") ? [card] : []), ...card.querySelectorAll("a[href]")].forEach(a => {
      if (/^(#|javascript:|$)/i.test(a.getAttribute("href"))) return; // pautan kosong tak ditunjuk
      const l = el("a", "", a.querySelector("h3") ? "Play now" : card === a ? "Visit game" : a.textContent.trim() || "Visit game");
      l.href = a.href; l.target = "_blank"; l.rel = "noopener"; links.appendChild(l);
    });
    const play = card.querySelector("[data-play]");
    if (play) { // tutup dunia dulu, baru mula game
      const go = el("button", "explore-btn", "Play now"); go.type = "button";
      go.onclick = () => { leave(); setTimeout(() => play.click(), 450); };
      links.appendChild(go);
    }
    if (links.children.length) body.appendChild(links);
    world.replaceChildren(sky, back, body, panel); // kawalan bunyi ikut masuk
    opener = document.activeElement;
    world.showModal(); world.scrollTop = 0; back.focus();
    history.pushState({ world: true }, "");
    sfx.page(); scape = kind;
    if (retune) retune(45 + (hue % 60), 350 + (hue % 180) * 4);
  }
  function close() {
    if (!world.open || closing) return;
    closing = true; sfx.page(); scape = view;
    if (retune) retune(...HUM[view]);
    world.classList.add("leaving");
    setTimeout(() => { world.close(); document.body.appendChild(panel); world.classList.remove("leaving"); closing = false; opener?.focus(); }, calm ? 0 : 320);
  }
  function leave() { if (history.state?.world) history.back(); else close(); }
  addEventListener("popstate", close);
  world.addEventListener("cancel", e => { e.preventDefault(); leave(); });

  document.querySelectorAll(".game-card").forEach(card => {
    const b = el("button", "explore-btn", "Explore world"); b.type = "button";
    if (!card.matches("a, button")) card.appendChild(b);
  });
  document.addEventListener("click", e => {
    const card = e.target.closest(".game-card");
    if (!card || world.contains(card)) return;
    const own = e.target.closest("a, button, input, label");
    if (own && own !== card && !own.classList.contains("explore-btn")) return; // fungsi asal kekal
    e.preventDefault(); e.stopPropagation();
    const r = card.getBoundingClientRect();
    open(card, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  }, true);
}

// ===== OBJEK 3D INTERAKTIF (bukan untuk Intro & Homepage) =====
const OBJ = {
  about: [".about-hero-decoration", "Identity core", "#55e6ff", "#dfe8f0", "#4d8dff", 523],
  works: [".works-hero-visual", "Mechanical assembly", "#4da3ff", "#ffc45c", "#dfe8f0", 196],
  gallery: [".gallery-hero-visual", "Power planet", "#b98cff", "#ff6fd0", "#8ee8ff", 659],
  games: [".games-visual", "Rubik cube", "#9b6bff", "#45e0ff", "#ffa14a", 330],
  feedback: [".feedback-intro", "Signal transmitter", "#4fe0b8", "#dfe8f0", "#55c8ff", 784],
  contact: [".contact-section", "Signal beacon", "#ffc45c", "#ff8a5c", "#8ee8ff", 440]
}[view];
const objHost = OBJ && document.querySelector(OBJ[0]);
if (objHost) {
  const [, name, c1, c2, c3, base] = OBJ;
  const div = (parent, cls, tf) => { const d = document.createElement("div"); d.className = cls || ""; if (tf) d.style.transform = tf; parent.appendChild(d); return d; };
  const spin = (parent, tf, cls, sec) => { const s = div(div(parent, "", tf), cls + " spin"); s.style.animationDuration = Math.abs(sec) + "s"; if (sec < 0) s.style.animationDirection = "reverse"; return s; };
  const stage = document.createElement("div");
  stage.className = "tech tech-" + view; stage.tabIndex = 0;
  stage.setAttribute("role", "group"); stage.setAttribute("aria-label", name + ". Drag to rotate, press Enter to activate.");
  stage.style.cssText = `--c1:${c1};--c2:${c2};--c3:${c3}`;
  objHost.classList.add("has-tech");
  objHost.insertBefore(stage, view === "contact" ? objHost.querySelector(".contact-grid") : null);
  const body = div(stage, "tech-body");
  let rx = -22, ry = view === "games" ? 34 : 24, tx = 0, ty = 0, vy = 0, drag = null, moved = 0, hit = null, used = false, seen = true, planet, until = 0, lookOnly = false;
  let cam = new DOMMatrix().rotateAxisAngle(1, 0, 0, -28).rotateAxisAngle(0, 1, 0, 38);
  const look = (dx, dy) => { cam = new DOMMatrix().rotateAxisAngle(1, 0, 0, -dy * .6).rotateAxisAngle(0, 1, 0, dx * .6).multiply(cam); draw(); };

  function blip(kind) {
    if (Date.now() < until) return;
    until = Date.now() + (kind === "go" ? 350 : 110);
    if (kind === "hover") tone(base * 2, base * 2.5, 0.1, 0.035, "sine", 0, 0.01, true);
    else if (kind === "turn") { noise(2400, 700, 0.07, 0.12, 0, 0.004, "bandpass", false, 3); tone(170, 90, 0.07, 0.07, "square"); }
    else if (view === "works") [0, .09, .18].forEach(w => { noise(1800, 400, .08, .14, w, .004, "bandpass"); tone(base, base * .6, .1, .07, "square", w); });
    else if (view === "gallery") { tone(80, 320, .6, .16, "sine", 0, .1, true); noise(300, 2600, .6, .1, 0, .3, "bandpass", true); }
    else if (view === "feedback") [0, .1, .2, .34].forEach((w, i) => tone(base * (1 + i * .25), base * (1 + i * .25), .07, .06, "sine", w, .005, true));
    else [1, 1.5, 2].forEach((k, i) => tone(base * k, base * k * 1.01, .3, .07, "sine", i * .07, .02, true));
  }

  // ---------- Rubik 3x3 ----------
  const COL = ["#9b6bff", "#45e0ff", "#3d7bff", "#ffa14a", "#cfd8e6", "#d25cff"];
  const FACES = [[[0, 0, 1], ""], [[0, 0, -1], "rotateY(180deg)"], [[1, 0, 0], "rotateY(90deg)"], [[-1, 0, 0], "rotateY(-90deg)"], [[0, -1, 0], "rotateX(90deg)"], [[0, 1, 0], "rotateX(-90deg)"]];
  const turn90 = (a, [x, y, z]) => a === 0 ? [x, -z, y] : a === 1 ? [z, y, -x] : [-y, x, z];
  const world = (k, v) => [0, 1, 2].map(i => k.m[0][i] * v[0] + k.m[1][i] * v[1] + k.m[2][i] * v[2]);
  const css = k => `matrix3d(${k.m.map(v => v.join() + ",0").join()},${k.p.map(v => v * 48).join()},1)`;
  let cubes = [], queue = [], past = [], busy = null, info;

  function buildCube() {
    body.textContent = ""; cubes = []; queue = []; past = []; busy = null;
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
      if (!x && !y && !z) continue;
      const k = { p: [x, y, z], m: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], faces: [], el: div(body, "cubelet") };
      FACES.forEach(([n, rot], i) => {
        if (!n.some((v, a) => v && v === k.p[a])) return;
        const f = div(k.el, "face", rot + " translateZ(23px)"); f.style.setProperty("--f", COL[i]);
        f.cube = k; f.normal = n; k.faces.push(f);
      });
      k.el.style.transform = css(k); cubes.push(k);
    }
  }
  function solved() {
    const sides = {};
    cubes.forEach(k => k.faces.forEach(f => (sides[world(k, f.normal)] ||= new Set()).add(f.style.getPropertyValue("--f"))));
    return Object.values(sides).every(s => s.size === 1);
  }
  const say = t => { if (info) info.textContent = t; };
  function next() {
    if (busy || !queue.length) return;
    const mv = busy = queue.shift(), [a, layer, d] = mv;
    const set = cubes.filter(k => k.p[a] === layer), start = performance.now(), ms = calm ? 1 : mv[4] || 220;
    blip("turn");
    (function frame(now) {
      if (busy !== mv) return; // reset ditekan
      const t = Math.min(1, Math.max(0, (now - start) / ms)), e = t * t * (3 - 2 * t);
      set.forEach(k => k.el.style.transform = `rotate${"XYZ"[a]}(${d * 90 * e}deg) ${css(k)}`);
      if (t < 1) return requestAnimationFrame(frame);
      set.forEach(k => {
        for (let i = 0; i < (d + 4) % 4; i++) { k.p = turn90(a, k.p); k.m = k.m.map(v => turn90(a, v)); }
        k.el.style.transform = css(k);
      });
      if (mv[3] !== "undo") {
        const last = past[past.length - 1];
        if (last && last[0] === a && last[1] === layer && last[2] === -d) past.pop(); else past.push([a, layer, d]);
      }
      busy = null;
      say(queue.length ? "Turning…" : solved() ? "Solved!" : `Scrambled · ${past.length} moves to undo`);
      next();
    })(start);
  }
  const push = (...moves) => { used = true; queue.push(...moves); next(); };
  const idle = () => !busy && !queue.length;
  const ACTIONS = {
    Scramble() {
      if (!idle()) return;
      let prev = "";
      const list = [];
      while (list.length < 20) {
        const a = Math.random() * 3 | 0, l = Math.random() < .5 ? -1 : 1;
        if (prev === a + "," + l) continue;
        prev = a + "," + l; list.push([a, l, Math.random() < .5 ? -1 : 1, "", 130]);
      }
      push(...list);
    },
    Solve() { if (idle() && past.length) push(...past.splice(0).reverse().map(([a, l, d]) => [a, l, -d, "undo", 180])); },
    Reset() { buildCube(); say("Solved!"); }
  };

  // ---------- Objek lain ----------
  if (view === "games") {
    buildCube();
    const bar = div(objHost, "cube-bar");
    Object.keys(ACTIONS).forEach(t => { const b = document.createElement("button"); b.type = "button"; b.className = "explore-btn"; b.textContent = t; b.onclick = ACTIONS[t]; bar.appendChild(b); });
    const mode = document.createElement("button");
    mode.type = "button"; mode.className = "explore-btn cube-mode";
    const label = () => { mode.textContent = lookOnly ? "Mode: rotate cube" : "Mode: turn layers"; mode.setAttribute("aria-pressed", lookOnly); };
    mode.onclick = () => { lookOnly = !lookOnly; label(); };
    label(); objHost.appendChild(mode);
    stage.addEventListener("contextmenu", e => e.preventDefault());
    info = div(objHost, "cube-info"); info.setAttribute("role", "status");
    info.textContent = "Drag a sticker to turn a layer. To look around: drag outside the cube, right-drag, or switch mode.";
  } else if (view === "about") {
    div(body, "orb");
    [0, 60, 120].forEach(a => div(body, "wire", `rotateY(${a}deg)`));
    [[70, 0, 62, 9], [20, 55, 82, -13], [-55, -35, 102, 18]].forEach(([x, y, r, sec]) => {
      const tilt = div(body, "", `rotateX(${x}deg) rotateY(${y}deg)`);
      [-5, 0, 5].forEach(z => { const g = spin(tilt, `translateZ(${z}px)`, "band", sec); g.style.setProperty("--r", r + "px"); if (!z) div(g, "bead", `translateX(${r}px)`); });
    });
    for (let i = 0; i < 14; i++) div(spin(body, `rotateY(${i * 26}deg) rotateX(${i * 47}deg)`, "", (i % 2 ? -1 : 1) * (5 + i % 5)), "dot", `translateX(${70 + i * 4}px)`);
    [[-105, -40, 40, 30], [108, 0, 20, -35], [-40, 85, 80, 8]].forEach(([x, y, z, r]) => div(body, "glass", `translate3d(${x}px,${y}px,${z}px) rotateY(${r}deg)`));
  } else if (view === "works") {
    const part = (tf, cls) => div(div(body, "part", ""), cls || "", tf);
    const gear = (x, y, z, r, teeth, sec, color) => {
      const pts = Array.from({ length: teeth * 4 }, (_, i) => { const a = i / teeth / 4 * 6.283, q = i % 4 < 2 ? r : r * .82; return `${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)}`; }).join(" ");
      const g = part(`translate3d(${x}px,${y}px,${z}px)`);
      for (let i = 0; i < 4; i++) spin(g, `translateZ(${i * 4}px)`, "gear", sec).innerHTML = `<svg viewBox="${-r} ${-r} ${r * 2} ${r * 2}" width="${r * 2}" height="${r * 2}" style="margin:${-r}px"><polygon points="${pts}" fill="${i < 3 ? "#394457" : "#aab6c8"}" stroke="${color}"/><circle r="${r * .5}" fill="#1b2231" stroke="${color}" stroke-width="3"/><path d="M${-r * .5} 0H${r * .5}M0 ${-r * .5}V${r * .5}" stroke="#aab6c8" stroke-width="5"/><circle r="6" fill="${color}"/></svg>`;
    };
    part("translate3d(0,0,-30px)", "plate");
    gear(-35, 10, -8, 58, 14, 9, c1); gear(48, -28, 2, 38, 10, -6, c2); gear(52, 48, -14, 30, 8, -4.5, c3);
    [-1, 1].forEach(s => {
      const root = part(`translate3d(${s * 95}px,70px,20px) rotateZ(${s * -28}deg)`);
      const upper = div(div(root, "swing"), "arm");
      div(div(upper, "swing joint"), "arm fore");
    });
    part("translate3d(-70px,-80px,20px)", "piston").appendChild(document.createElement("i"));
  } else if (view === "gallery") {
    planet = div(body, "planet-core");
    [[90, 0, 88, 6, c1], [0, 0, 104, -9, c2], [0, 90, 116, 12, c3], [62, 45, 130, -7, c1], [62, -45, 142, 10, c2]].forEach(([x, y, r, sec, col], i) => {
      const s = spin(body, `rotateX(${x}deg) rotateY(${y}deg)`, "trail", sec);
      s.style.setProperty("--r", r + "px"); s.style.setProperty("--k", col);
      div(s, "bead", `translateY(${-r}px)`); if (i % 2) div(s, "bead", `translateY(${r}px)`);
    });
  } else if (view === "feedback") {
    [52, 40, 28].forEach((r, i) => div(body, "disc", `translateY(${92 - i * 9}px) rotateX(90deg)`).style.setProperty("--r", r + "px"));
    [0, 90].forEach(a => div(body, "mast", `rotateY(${a}deg)`));
    [22, 40, 58].forEach((r, i) => div(body, "disc dish", `translateY(${20 - i * 11}px) rotateX(90deg)`).style.setProperty("--r", r + "px"));
    div(body, "orb tiny", "translateY(-30px)");
    for (let i = 0; i < 4; i++) div(div(body, "", "translateY(-30px) rotateX(90deg)"), "wave").style.animationDelay = -i * .6 + "s";
    [-1, 1].forEach(s => div(div(body, "antenna", `translate3d(${s * 78}px,20px,0) rotateZ(${s * 18}deg)`), "tip"));
    for (let i = 0; i < 8; i++) div(spin(body, `translateY(${-60 + i * 17}px) rotateX(90deg)`, "", (i % 2 ? -1 : 1) * (7 + i)), "dot node", `translateX(${70 + i % 3 * 22}px)`);
  } else {
    [0, 45, 90, 135].forEach(a => div(body, "gem", `rotateY(${a}deg)`));
    div(body, "ring", "rotateX(75deg)"); div(body, "ring small", "translateY(45px) rotateX(75deg)");
  }

  // ---------- Interaksi ----------
  const draw = () => {
    if (view === "games") { body.style.transform = cam.toString(); return; }
    const x = rx + tx, y = ry + ty;
    body.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
    if (planet) planet.style.transform = `rotateY(${-y}deg) rotateX(${-x}deg)`; // planet kekal
  };
  const speed = r => stage.getAnimations({ subtree: true }).forEach(a => { a.playbackRate = r; });
  let calmDown;
  function activate() {
    blip("go");
    stage.classList.remove("on"); void stage.offsetWidth; stage.classList.add("on");
    if (view === "contact" && !calm) vy = 9;
    speed(4); clearTimeout(calmDown); calmDown = setTimeout(() => { speed(1); stage.classList.remove("on"); }, 2200);
    draw();
  }
  function turnByDrag(dx, dy) {
    const k = hit.cube, n = world(k, hit.normal);
    const screen = v => { const s = new DOMPoint(...v).matrixTransform(cam); return [s.x, s.y]; };
    let best = null, score = 0;
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((t, i) => {
      if (n[i]) return;
      const s = screen(t), v = (dx * s[0] + dy * s[1]) / (Math.hypot(...s) || 1);
      if (Math.abs(v) > Math.abs(score)) { score = v; best = t.map(c => c * Math.sign(v)); }
    });
    if (!best) return;
    const w = [n[1] * best[2] - n[2] * best[1], n[2] * best[0] - n[0] * best[2], n[0] * best[1] - n[1] * best[0]];
    const axis = w.findIndex(v => v);
    push([axis, k.p[axis], Math.sign(w[axis])]);
  }
  stage.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { blip("hover"); if (view !== "games") speed(2); } });
  stage.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; moved = 0; used = true; hit = e.target.cube && !lookOnly && !e.shiftKey && e.button === 0 ? e.target : null; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", e => {
    if (drag) {
      const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
      moved += Math.abs(dx) + Math.abs(dy);
      if (hit) { if (Math.hypot(dx, dy) > 14) { turnByDrag(dx, dy); drag = hit = null; } return; }
      if (view === "games") look(dx, dy);
      else { ry += dx * .5; rx = Math.max(-70, Math.min(70, rx - dy * .5)); }
      drag = [e.clientX, e.clientY];
    } else if (e.pointerType === "mouse" && view !== "games") {
      const r = stage.getBoundingClientRect();
      ty = ((e.clientX - r.left) / r.width - .5) * 30; tx = -((e.clientY - r.top) / r.height - .5) * 30;
    }
    draw();
  });
  stage.addEventListener("pointerup", () => { if (drag && moved < 8 && view !== "games") activate(); drag = hit = null; });
  stage.addEventListener("pointercancel", () => { drag = hit = null; });
  stage.addEventListener("pointerleave", () => { tx = ty = 0; speed(1); draw(); });
  stage.addEventListener("keydown", e => {
    const face = { r: [0, 1, 1], l: [0, -1, -1], u: [1, -1, -1], d: [1, 1, 1], f: [2, 1, 1], b: [2, -1, -1] }[e.key.toLowerCase()];
    if (view === "games" && face && !e.ctrlKey && !e.metaKey) push([face[0], face[1], e.shiftKey ? -face[2] : face[2]]);
    else if ((e.key === "Enter" || e.key === " ") && view !== "games") { e.preventDefault(); activate(); }
    else if (view === "games" && e.key.startsWith("Arrow")) {
      e.preventDefault();
      look(...{ ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key]);
    }
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); ry += e.key === "ArrowLeft" ? -20 : 20; draw(); }
  });
  new IntersectionObserver(([en]) => { seen = en.isIntersecting; }).observe(stage);
  draw();
  if (!calm) (function loop(now) {
    if (seen && !drag) {
      if (view === "contact") { ry += .18 + vy; vy *= .93; draw(); }
      else if (view !== "games" && view !== "gallery") { ry += Math.cos(now / 2500) * .12 || 0; draw(); }
    }
    requestAnimationFrame(loop);
  })(0);
}

})();

/* ===== JAM & TARIKH (semua page) ===== */
(function () {
    if (document.querySelector(".intro-screen")) return; // Intro tak perlu jam
    const box = document.createElement("div");
    box.className = "site-clock";
    const time = document.createElement("time"), date = document.createElement("span");
    box.append(time, date);
    const navbar = document.querySelector(".navbar");
    (navbar || document.body).appendChild(box); // jam duduk dalam navbar (atas)
    function tick() {
        const now = new Date(); // ikut masa peranti pelawat
        time.textContent = now.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).toUpperCase();
        time.dateTime = now.toISOString();
        date.textContent = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        setTimeout(tick, 1000 - now.getMilliseconds());
    }
    tick();
})();