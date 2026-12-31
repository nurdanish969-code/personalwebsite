document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const screen = document.querySelector(".intro-screen");
    const button = document.querySelector("#enterButton");
    const starField = document.querySelector("#starField");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let leaving = false;

    // Bintang di skrin awal
    for (let i = 0; starField && i < 85; i++) {
        const s = document.createElement("span");
        const size = Math.random() * 2 + 1;
        s.className = "star";
        s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-delay:${Math.random() * 4}s`;
        starField.appendChild(s);
    }

    // Buang animasi lama
    document.querySelector(".transition-overlay")?.remove();

    const clamp = v => Math.min(1, Math.max(0, v));
    const phase = (t, a, b) => clamp((t - a) / (b - a));
    const easeOut = p => 1 - Math.pow(1 - p, 3);
    const rand = (a, b) => a + Math.random() * (b - a);

    function play() {
        // Butang SKIP, ada masa animasi je
        const skip = document.createElement("button");
        skip.type = "button";
        skip.textContent = "SKIP ⏭";
        skip.style.cssText = "position:fixed;top:24px;right:24px;z-index:200;padding:9px 16px;background:transparent;color:#E5E5E3;border:1px solid rgba(229,229,227,.5);border-radius:20px;font:bold 10px Arial,sans-serif;letter-spacing:2px;cursor:pointer;opacity:.45";
        screen.appendChild(skip);
        const terus = () => { window.location.href = "/personalwebsite/personalwebsite/homepage.html#enter"; };
        skip.onmouseenter = () => { skip.style.opacity = "1"; };
        skip.onmouseleave = () => { skip.style.opacity = ".45"; };
        skip.onclick = terus;
        document.addEventListener("keydown", e => { if (e.key === "Escape") terus(); });

        const canvas = document.createElement("canvas");
        canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:100";
        screen.appendChild(canvas);
        const c = canvas.getContext("2d");
        let W, H, U;

        function resize() {
            const d = Math.min(window.devicePixelRatio || 1, 2);
            W = innerWidth; H = innerHeight;
            canvas.width = W * d; canvas.height = H * d;
            c.setTransform(d, 0, 0, d, 0, 0);
            U = Math.min(W, H) / 500;
        }
        resize();
        addEventListener("resize", resize);

        const stars = Array.from({ length: 130 }, () => ({ a: rand(0, 6.283), r: rand(0.05, 1), v: rand(0.5, 1.5) }));
        const sparks = [];

        // 8 hirisan batu yang bercantum jadi meteor
        const rocks = Array.from({ length: 8 }, (_, i) => {
            const a = i * Math.PI / 4;
            const points = [[0, 0]];
            [0, 0.5, 1].forEach(k => {
                const r = k === 0.5 ? rand(88, 105) : 90;
                const b = a + k * Math.PI / 4;
                points.push([Math.cos(b) * r, Math.sin(b) * r]);
            });
            return { points, dir: a + Math.PI / 8, color: i % 2 ? "#4a3532" : "#3a2a29" };
        });

        function glow(x, y, r, color) {
            if (r <= 0) return;
            const g = c.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, color);
            g.addColorStop(1, "rgba(182,42,45,0)");
            c.fillStyle = g;
            c.beginPath();
            c.arc(x, y, r, 0, 6.283);
            c.fill();
        }

        // UI pecah jadi batu kecil, kemudian jadi meteor
        const pebbles = [];
        const ui = document.querySelectorAll(".site-logo, .header-label, .intro-subtitle, .title-decoration, .intro-content h1, .intro-description, .enter-button, .intro-footer");
        ui.forEach((el, n) => {
            const box = el.getBoundingClientRect();
            const total = Math.min(60, Math.max(12, Math.round(box.width * box.height / 500)));
            for (let i = 0; i < total; i++) {
                const a = rand(0, 6.283), r = Math.sqrt(Math.random()) * 80;
                pebbles.push({
                    x: box.left + rand(0, box.width), y: box.top + rand(0, box.height),
                    tx: Math.cos(a) * r, ty: Math.sin(a) * r,
                    delay: n * 0.07 + rand(0, 0.3), size: rand(2.5, 6), spin: rand(-6, 6),
                    color: ["#e5e5e3", "#d5575e", "#8a6a66", "#5a4240"][i % 4]
                });
            }
            // UI jatuh ke bawah sambil hilang
            const wait = n * 0.07 + "s";
            el.style.transition = `opacity .5s ease ${wait}, transform .7s ease-in ${wait}`;
            el.style.opacity = "0";
            el.style.transform = "translateY(40px)";
        });

        const start = performance.now();
        let last = start;

        // MASA (saat) — ubah sini kalau nak laju atau perlahan
        const BURN = 2.6, BOOM = 5.3, END = 7;

        function frame(now) {
            const T = (now - start) / 1000;
            const t = T - 0.8;
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;

            const form = phase(T, 1.8, 2.4); // batu kecil jadi meteor
            const dark = phase(T, 0.2, 1.2);
            const fire = phase(t, BURN, BURN + 1.2);      // api naik perlahan
            const rush = Math.pow(phase(t, 3.4, 4.8), 2); // mula pecut
            const zoom = Math.pow(phase(t, 4.3, BOOM), 2);
            const boom = easeOut(phase(t, BOOM, BOOM + 1));
            const alive = 1 - phase(t, BOOM, BOOM + 0.8);
            const shake = (t < BOOM ? rush * 5 : (1 - boom) * 14) * U;
            const max = Math.hypot(W, H) / 2;

            c.globalCompositeOperation = "source-over";
            c.clearRect(0, 0, W, H);
            c.fillStyle = `rgba(16,16,18,${dark})`;
            c.fillRect(0, 0, W, H);

            const speed = 0.02 + rush * 0.9;
            stars.forEach(s => {
                s.r += dt * speed * s.v;
                if (s.r > 1) s.r = 0.05;
                const x = Math.cos(s.a), y = Math.sin(s.a);
                const d = s.r * max, len = speed * 90 * s.r + 1.5;
                c.strokeStyle = `rgba(255,230,225,${s.r * 0.8 * dark})`;
                c.beginPath();
                c.moveTo(W / 2 + x * d, H / 2 + y * d);
                c.lineTo(W / 2 + x * (d + len), H / 2 + y * (d + len));
                c.stroke();
            });

            c.save();
            c.translate(W / 2 + rand(-shake, shake), H / 2 + rand(-shake, shake));
            const scale = U * (1 + zoom * 2.2);
            c.scale(scale, scale);

            // Api hanya keluar selepas delay
            if (fire > 0 && t < BOOM) {
                for (let i = 0; i < Math.ceil(fire * 7); i++) {
                    sparks.push({ x: rand(-75, 75), y: rand(-60, 60), vx: rand(60, 160) * (1 + rush), vy: rand(-260, -100) * (1 + rush), life: 1 });
                }
            }
            c.globalCompositeOperation = "lighter";
            for (let i = sparks.length - 1; i >= 0; i--) {
                const p = sparks[i];
                p.life -= dt * 1.8;
                if (p.life <= 0) { sparks.splice(i, 1); continue; }
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                glow(p.x, p.y, 4 + p.life * 22, `rgba(255,${Math.round(50 + p.life * 150)},40,${p.life * 0.4 * alive})`);
            }
            glow(0, 0, 170, `rgba(255,90,40,${fire * 0.7 * alive})`);

            // Batu meteor (terpelanting bila meletup)
            c.globalCompositeOperation = "source-over";
            rocks.forEach(r => {
                const far = boom * 520;
                c.save();
                c.globalAlpha = alive * form;
                c.translate(Math.cos(r.dir) * far, Math.sin(r.dir) * far);
                c.rotate(boom * 1.5);
                c.beginPath();
                r.points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
                c.closePath();
                c.fillStyle = r.color;
                c.fill();
                c.lineWidth = 1.5;
                c.strokeStyle = `rgba(255,${Math.round(190 - fire * 70)},${Math.round(180 - fire * 130)},${0.35 + fire * 0.6})`;
                c.stroke();
                c.restore();
            });

            c.globalCompositeOperation = "lighter";
            glow(0, 0, 20 + fire * 45 + rush * 35, `rgba(255,215,150,${fire * alive})`);
            c.restore();

            // Batu kecil terbang ke tengah
            c.globalCompositeOperation = "source-over";
            const gone = phase(T, 2.0, 2.5);
            if (gone < 1) pebbles.forEach(p => {
                const k = phase(T, p.delay, p.delay + 1.5);
                if (k <= 0) return;
                const e = k * k * (3 - 2 * k);
                const swirl = Math.sin(k * Math.PI) * 60;
                c.save();
                c.globalAlpha = Math.min(1, k * 5) * (1 - gone);
                c.translate(
                    p.x + (W / 2 + p.tx * U - p.x) * e + Math.sin(p.spin) * swirl,
                    p.y + (H / 2 + p.ty * U - p.y) * e + Math.cos(p.spin) * swirl);
                c.rotate(p.spin * k);
                c.fillStyle = p.color;
                c.beginPath();
                c.moveTo(-p.size, -p.size * 0.6);
                c.lineTo(p.size * 0.7, -p.size);
                c.lineTo(p.size, p.size * 0.5);
                c.lineTo(-p.size * 0.4, p.size);
                c.closePath();
                c.fill();
                c.restore();
            });

            // Letupan: cahaya + dua gelombang
            if (t >= BOOM) {
                glow(W / 2, H / 2, boom * max * 1.6, `rgba(255,225,205,${1 - phase(t, BOOM + 0.2, BOOM + 1.1)})`);
                [0, 0.18].forEach(delay => {
                    const w = phase(t, BOOM + delay, BOOM + delay + 0.9);
                    if (w <= 0 || w >= 1) return;
                    c.strokeStyle = `rgba(255,160,140,${1 - w})`;
                    c.lineWidth = 8 * (1 - w) + 1;
                    c.beginPath();
                    c.arc(W / 2, H / 2, easeOut(w) * max, 0, 6.283);
                    c.stroke();
                });
            }

            // Fade ke warna homepage supaya transition nampak clean
            c.globalCompositeOperation = "source-over";
            c.fillStyle = `rgba(34,34,35,${phase(t, BOOM + 0.8, END - 0.1)})`;
            c.fillRect(0, 0, W, H);

            if (t < END) requestAnimationFrame(frame);
            else window.location.href = "/personalwebsite/personalwebsite/homepage.html#enter";
        }

        requestAnimationFrame(frame);
    }

    function enterWebsite() {
        if (!screen || leaving) return;
        leaving = true;
        if (reduceMotion) { window.location.href = "/personalwebsite/personalwebsite/homepage.html#enter"; return; }
        play();
    }

    button?.addEventListener("click", enterWebsite);
    document.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.target.closest?.(".sound-panel")) { e.preventDefault(); enterWebsite(); }
    });

    // Bila tekan butang Back, reset balik intro
    addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
});
