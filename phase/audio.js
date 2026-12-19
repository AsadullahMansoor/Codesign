const $ = (s) => document.querySelector(s),
  mix = [...document.querySelectorAll("label input")];
let track = 0,
  pos = 0,
  ctx,
  origin,
  playing = false,
  cursor,
  buses = [],
  compressor,
  savedAt = -1;
const titles = ["Afterglow", "Tidal bloom", "Night glass"],
  roots = [146.83, 174.61, 130.81],
  defaults = [60, 38, 52];
try {
  const data = JSON.parse(localStorage.phaseMix);
  track = data.track;
  pos = data.pos;
  mix.forEach((r, i) => (r.value = data.mix[i]));
} catch {}
const clock = (t) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
function save() {
  try {
    localStorage.phaseMix = JSON.stringify({
      track,
      pos,
      mix: mix.map((r) => +r.value),
    });
    $("#save").textContent = "Position & mix saved on this device";
  } catch {
    $("#save").textContent = "Session only · storage unavailable";
  }
}
function levels() {
  mix.forEach((r, i) => {
    r.style.setProperty("--pct", r.value + "%");
    r.nextElementSibling.textContent = r.value + "%";
    if (buses[i])
      buses[i].gain.setTargetAtTime(r.value / 100, ctx.currentTime, 0.04);
  });
  save();
}
mix.forEach((r) => (r.oninput = levels));
$("#reset").onclick = () => {
  mix.forEach((r, i) => (r.value = defaults[i]));
  levels();
};
function tone(layer, hz, time, duration, peak, pan) {
  const osc = ctx.createOscillator(),
    g = ctx.createGain(),
    p = ctx.createStereoPanner();
  osc.frequency.value = hz;
  p.pan.value = pan;
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(peak, time + [1.2, 0.03, 0.013][layer]);
  g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  osc.connect(g).connect(p).connect(buses[layer]);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}
// One shared scale keeps independent layers consonant across the 236-second score.
function fill() {
  const beat = [0.5, 0.625, 0.4][track];
  cursor = Math.max(cursor, Math.floor((ctx.currentTime - origin) / beat));
  while (
    cursor * beat + origin < ctx.currentTime + 0.35 &&
    cursor * beat < 236
  ) {
    const n = cursor++,
      t = Math.max(ctx.currentTime, origin + n * beat);
    const root = roots[track],
      scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21],
      bar = Math.floor(n / 8);
    const note = (k) => root * 2 ** (scale[k % 10] / 12);
    const k = [0, 3, 1, 4, 0, 2, 4, 1][(bar + track) % 8];
    if (n % 8 === 0 || n === startStep) {
      [k, k + 2, k + 4].forEach((v, j) => {
        tone(0, note(v), t, beat * 16, 0.115, j * 0.55 - 0.55);
        tone(0, note(v) * 1.003, t, beat * 15, 0.08, 0.55 - j * 0.55);
      });
    }
    if (n % 2 === 0) tone(1, note(k) / 2, t, beat * 2, 0.23, 0);
    if ((n * 7 + bar + track) % 5 < 2)
      tone(
        2,
        note((n * 3 + bar * 7 + track) % 7) * 2,
        t,
        beat * 7,
        0.105,
        Math.sin(n) * 0.7,
      );
  }
}
let startStep;
function stopSound() {
  if (!ctx) return;
  for (const bus of buses) {
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
    setTimeout(() => bus.disconnect(), 110);
  }
  buses = [];
}
function startSound() {
  stopSound();
  buses = mix.map((r) => {
    const g = ctx.createGain();
    g.gain.value = r.value / 100;
    g.connect(compressor);
    return g;
  });
  origin = ctx.currentTime - pos;
  cursor = startStep = Math.floor(pos / [0.5, 0.625, 0.4][track]);
  fill();
}
function refresh() {
  document.body.style.setProperty("--hue", [0, 255, 60][track] + "deg");
  document.body.classList.toggle("playing", playing);
  $("h1").textContent = titles[track];
  $("#scene").textContent = "0" + (track + 1) + " / 03";
  $(".print small").innerHTML = "AM—0" + (track + 1) + "<br>STEREO";
  $("#play").textContent = playing ? "Ⅱ" : "▶";
  $("#play").setAttribute("aria-label", playing ? "Pause" : "Play");
  $("#status").textContent = playing
    ? "Now playing"
    : pos >= 236
      ? "Finished"
      : pos
        ? "Paused"
        : "Ready to play";
  paint();
  save();
}
function seek(v) {
  pos = Math.min(236, Math.max(0, v));
  if (pos === 236) {
    playing = false;
    stopSound();
  } else if (playing) startSound();
  refresh();
}
$("#play").onclick = async () => {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      compressor = ctx.createDynamicsCompressor();
      compressor.connect(ctx.destination);
    }
    await ctx.resume();
    playing = !playing;
    if (playing) {
      if (pos >= 236) pos = 0;
      startSound();
    } else stopSound();
    refresh();
  } catch {
    $("#status").textContent = "Audio unavailable · retry playback";
  }
};
$("#seek").oninput = (e) => seek(+e.target.value);
$("#skip").onclick = () => seek(pos + 10);
$("#back").onclick = () => seek(pos - 10);
$("#next").onclick = () => {
  track = (track + 1) % 3;
  seek(0);
};
$("#prev").onclick = () => {
  track = (track + 2) % 3;
  seek(0);
};
function paint() {
  $("time").textContent = clock(pos);
  $("#seek").value = Math.floor(pos);
  $("#seek").setAttribute("aria-valuetext", clock(pos));
  const c = $("canvas").getContext("2d");
  c.clearRect(0, 0, 1100, 128);
  for (let x = 0; x < 1100; x += 8) {
    const h =
      6 +
      Math.abs(Math.sin(x * 0.045 + track) * Math.cos(x * 0.008)) * 78 +
      Math.abs(Math.sin(x * 7)) * 31;
    c.fillStyle = x <= (pos / 236) * 1100 ? "#e4ceff" : "#766d89";
    c.fillRect(x, 64 - h / 2, 4, h);
  }
  c.fillStyle = "white";
  c.fillRect(Math.min(1096, (pos / 236) * 1100), 0, 4, 128);
}
setInterval(() => {
  if (!playing) return;
  pos = ctx.currentTime - origin;
  if (pos >= 236) return seek(236);
  fill();
  paint();
  if (savedAt !== Math.floor(pos)) {
    save();
    savedAt = Math.floor(pos);
  }
}, 100);
window.addEventListener("pagehide", save);
levels();
refresh();
