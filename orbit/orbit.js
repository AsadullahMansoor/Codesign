const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  canvas = $("canvas"),
  c = canvas.getContext("2d"),
  scrub = $("#scrub");
const palette = [
  "#caff38",
  "#ff5734",
  "#b7afff",
  "#ffc8df",
  "#f9f4dd",
  "#19191b",
];
let mode = 0,
  paper = 0,
  t = 0,
  playing = !matchMedia("(prefers-reduced-motion:reduce)").matches,
  last = performance.now();
$(".colors").innerHTML = palette
  .map(
    (v, i) =>
      '<button aria-label="' +
      ["Lime", "Flame", "Lilac", "Rose", "Ivory", "Black"][i] +
      '" style="--bg:' +
      v +
      '"></button>',
  )
  .join("");
function fit(text, y, size, weight) {
  c.font = weight + " " + size + "px Inter, sans-serif";
  const w = c.measureText(text).width;
  if (w > 960)
    c.font =
      weight + " " + Math.floor((size * 960) / w) + "px Inter, sans-serif";
  c.fillText(text, 52, y, 960);
}
function draw() {
  const ink = paper === 5 ? palette[0] : "#101011",
    theta = 2 * Math.PI * t;
  c.fillStyle = palette[paper];
  c.fillRect(0, 0, 1080, 1350);
  c.strokeStyle = c.fillStyle = ink;
  c.save();
  c.beginPath();
  c.rect(0, 310, 1080, 905);
  c.clip();
  c.translate(540, 762);
  const n = +$("#count").value;
  for (let i = 0; i < n; i++) {
    const u = i / n,
      phase = theta + u * 3.9;
    c.save();
    c.beginPath();
    if (mode === 0) {
      c.rotate(Math.PI * u + theta / 2);
      c.ellipse(
        0,
        0,
        470 - u * 62,
        125 + 76 * Math.sin(phase) + 48 * u,
        0,
        0,
        Math.PI * 2,
      );
    } else if (mode === 1) {
      c.translate(0, (u - 0.5) * 475);
      c.rotate(0.7 * Math.sin(phase));
      c.roundRect(-402, -155, 804, 310, 70);
    } else {
      c.rotate(Math.PI * 2 * u + theta);
      c.ellipse(
        0,
        204,
        102 + 45 * Math.sin(theta + u * 12.56637),
        243,
        Math.sin(phase) * 0.52,
        0,
        Math.PI * 2,
      );
    }
    c.lineWidth = 5 + 60 / n;
    c.stroke();
    c.restore();
  }
  c.restore();
  c.letterSpacing = "-3px";
  fit($("#name").value.trim() || "Orbit", 249, 285, 710);
  c.letterSpacing = "0px";
  c.fillRect(54, 297, 972, 5);
  c.fillRect(54, 1228, 972, 5);
  fit(
    ($("#venue").value.trim() || "OPEN EDITION").toUpperCase(),
    1304,
    50,
    620,
  );
  scrub.value = Math.round(t * 240);
  const time = (t * $("#duration").value).toFixed(2);
  $(".time output").textContent = time;
  scrub.setAttribute("aria-valuetext", time + " seconds");
  scrub.style.setProperty("--pct", 100 * t + "%");
}
function sync() {
  all(".choices button").forEach((b, i) =>
    b.setAttribute("aria-pressed", i === mode),
  );
  all(".colors button").forEach((b, i) =>
    b.setAttribute("aria-pressed", i === paper),
  );
  for (const input of all("aside [type=range]")) {
    input.style.setProperty(
      "--pct",
      (100 * (input.value - input.min)) / (input.max - input.min) + "%",
    );
    input.nextElementSibling.textContent =
      input.value + (input.id === "duration" ? "s" : "");
  }
  $("#play").textContent = playing ? "Ⅱ" : "▶";
  $("#play").setAttribute("aria-label", playing ? "Pause" : "Play");
  $("[role=status]").textContent =
    "Scrub to freeze a frame. Press Space to play.";
  draw();
}
all(".choices button").forEach(
  (b, i) =>
    (b.onclick = () => {
      mode = i;
      sync();
    }),
);
all(".colors button").forEach(
  (b, i) =>
    (b.onclick = () => {
      paper = i;
      sync();
    }),
);
all("aside input").forEach((r) => (r.oninput = sync));
$("#play").onclick = () => {
  playing = !playing;
  sync();
};
document.onkeydown = (e) => {
  if (
    e.code === "Space" &&
    !e.repeat &&
    !e.target.matches("button,input[type=text]")
  ) {
    e.preventDefault();
    $("#play").click();
  }
};
scrub.oninput = () => {
  playing = false;
  t = scrub.value / 240;
  sync();
};
$("#random").onclick = () => {
  mode = (mode + 1 + Math.floor(Math.random() * 2)) % 3;
  paper = (paper + 1 + Math.floor(Math.random() * 5)) % 6;
  $("#count").value = 8 + Math.floor(Math.random() * 36);
  t = Math.random();
  sync();
};
$("#reset").onclick = () => {
  all("aside input").forEach((r) => (r.value = r.defaultValue));
  mode = paper = t = 0;
  sync();
};
$("#download").onclick = () => {
  playing = false;
  sync();
  const a = document.createElement("a");
  a.href = canvas.toDataURL();
  a.download = "Orbit-" + mode + "-" + scrub.value + ".png";
  a.click();
  $("[role=status]").textContent =
    "PNG exported at 1080 × 1350 px. Frame paused.";
};
function tick(now) {
  if (playing && now - last >= 1000 / 30) {
    t = (t + (now - last) / (1000 * $("#duration").value)) % 1;
    draw();
  } else if (playing) return requestAnimationFrame(tick);
  last = now;
  requestAnimationFrame(tick);
}
sync();
document.fonts.ready.then(draw);
requestAnimationFrame(tick);
