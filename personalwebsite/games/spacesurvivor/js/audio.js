// Bunyi dijana oleh browser; hanya berbunyi selepas pengguna sentuh / tekan
let ac, master, volume = 0.6, lastShot = 0;
try { volume = Number(localStorage.getItem("ssVolume") ?? 0.6); } catch (e) {}
function unlockAudio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = volume; master.connect(ac.destination);
    [55, 82.5].forEach(f => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.04; o.connect(g).connect(master); o.start(); }); // ambient
  }
  if (ac.state !== "running") ac.resume();
}
["pointerdown", "keydown"].forEach(t => addEventListener(t, unlockAudio, true));
function SFX(name) {
  if (!ac || ac.state !== "running") return;
  if (name === "shoot") { if (ac.currentTime - lastShot < 0.09) return; lastShot = ac.currentTime; }
  const [from, to, time, vol, type] = {
    shoot: [880, 220, 0.08, 0.05, "square"], boom: [160, 40, 0.25, 0.15, "sawtooth"], hurt: [300, 60, 0.35, 0.2, "square"],
    level: [440, 1320, 0.4, 0.15, "triangle"], pick: [700, 1400, 0.18, 0.15, "sine"], boss: [70, 140, 1.2, 0.25, "sawtooth"]
  }[name];
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + time);
  o.connect(g).connect(master); o.start(t); o.stop(t + time);
}
const slider = Object.assign(document.createElement("input"), { type: "range", className: "volume", min: 0, max: 1, step: 0.05, value: volume, ariaLabel: "Volume" });
slider.oninput = () => { volume = Number(slider.value); if (master) master.gain.value = volume; try { localStorage.setItem("ssVolume", volume); } catch (e) {} };
document.body.appendChild(slider);
