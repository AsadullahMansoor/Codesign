const $ = (s) => document.querySelector(s);
const studies = [
  {
    title: "Veloce",
    type: "Graphics",
    tag: "Art direction, Visual identity",
    brief:
      "Announce the Veloce night run. A commuter should be able to spot the 10K distance and the 18 October date on a passing screen.",
    decision:
      "Keep the runner’s eye clear of the wordmark. Reserve the bottom strip for race information so that a change of date never requires retouching the photograph.",
    notes: [
      [
        "Brief alignment",
        "Missing",
        "The draft sells speed, but gives runners no date or distance. The revision groups both facts with the event name in a single line.",
      ],
      [
        "Typography",
        "Revise",
        "The slanted wordmark echoes the runner’s posture. Repeating that angle in the date would slow down scanning. Set the numbers upright with generous spacing.",
      ],
      [
        "Crop",
        "Keep",
        "The streaks lead left to right into the face. Keep the nose inside the frame and crop the trailing blur first when adapting the banner.",
      ],
    ],
  },
  {
    title: "Phase Shift",
    type: "UI/UX",
    tag: "Product design, Interaction",
    brief:
      "Let a listener resume a saved track and move back ten seconds with one tap. Keep elapsed and total time visible throughout.",
    decision:
      "Pull the transport controls into one row. The main action stays centered when playback changes state. In the listening room, three layers share a clock. You can find a phrase again without losing your mix.",
    notes: [
      [
        "Task completion",
        "Missing",
        "Previous track and rewind are different actions. A listener trying to recover one phrase risks leaving the song. Give the ten-second jump its own labeled control.",
      ],
      [
        "Hierarchy",
        "Revise",
        "The waveform and slider compete for the same gesture. Keep a single scrubber with a visible thumb and two time labels.",
      ],
      [
        "Visual continuity",
        "Keep",
        "The lavender play target stands out from the dark panel. Carry that relationship into the pause state so the control stays easy to find.",
      ],
    ],
  },
  {
    title: "Orbit",
    type: "Motion",
    tag: "Motion design, Creative coding",
    brief:
      "Build a looping identity for a digital arts festival. The name must stay readable at any point, including a paused frame.",
    decision:
      "Use one repeated contour with staggered rotation. The letterforms stay fixed while the contours move. The final editor adds two more geometries, a playhead and a frame export.",
    notes: [
      [
        "Recognition",
        "Missing",
        "The mark alone could belong to any event. Anchor the festival name in the upper left so a single captured frame carries the identity.",
      ],
      [
        "Rhythm",
        "Revise",
        "A rigid rotation makes the nested rings read as a flat disc. Delay each path by 80 milliseconds to open a moving gap between contours.",
      ],
      [
        "Accessibility",
        "Keep",
        "Black on chartreuse keeps the silhouette clear. The static composition preserves the event name and spacing when reduced motion is enabled.",
      ],
    ],
  },
];
function orbit(draft = false) {
  return (
    '<div class="artwork"><svg class="spin" viewBox="0 0 400 300" aria-hidden="true">' +
    Array.from({ length: 24 }, (_, i) => {
      const r = 137 - i * 3.8;
      return (
        '<path style="--n:' +
        (draft ? 0 : i) +
        '" fill="none" stroke="black" stroke-width="3.5" d="M ' +
        (200 - r) +
        " 150 Q200 " +
        (150 - r * 1.7) +
        " " +
        (200 + r) +
        " 150 Q200 " +
        (150 + r * 1.7) +
        " " +
        (200 - r) +
        ' 150Z"/>'
      );
    }).join("") +
    "</svg>" +
    (draft ? "" : '<div class="stamp">Orbit</div>') +
    "</div>"
  );
}
function art(i, draft = true) {
  if (i === 2) return orbit(draft);
  if (i === 1 && !draft)
    return '<div class="artwork player"><strong>Phase Shift</strong><div>1:24 ━━━━━━━━━ 3:56</div><div>−10s　 ▶　 +10s</div></div>';
  return (
    '<img loading="lazy" decoding="async" alt="' +
    (i ? "Lavender music player on a phone" : "Veloce running campaign") +
    '" src="assets/' +
    (i ? "phase" : "veloce") +
    '.webp">' +
    (draft ? "" : '<div class="race">NIGHT RUN <span>10K / 18 OCT</span></div>')
  );
}
function visual(i, draft = i !== 2) {
  return '<div class="visual">' + art(i, draft) + "</div>";
}
const projects = [
  [
    "veloce",
    "Plan a run",
    "A race identity and a pace calculator for the journey home.",
    "A poster needs to communicate at a glance. Once the runner stops scrolling, the question changes. Can they get home on time?",
    "The split sheet trades the slanted display face for upright numerals with fixed widths. Changing pace never shifts a column.",
    "Set the start to 23:00 and the train to 00:10. At 5:30 per kilometre with a 15-minute walk, the runner reaches the platform as the train leaves.",
    "The course is illustrative. The planner uses the times you enter and has no live transport feed.",
  ],
  [
    "phase",
    "Open player",
    "Three ambient pieces with a mixer that remembers your sound.",
    "The skip icon looks familiar. A listener trying to replay a phrase could use it and accidentally leave the piece.",
    "The waveform becomes the only scrubber. To make that gesture discoverable, a bright line marks the current position. Arrow keys adjust it by one second.",
    "Play Afterglow, lower Chimes and reload. Playback waits for a tap, with your mix and position restored.",
    "The waveform is an illustration. The synthesizer runs in the browser and settings stay on this device.",
  ],
  [
    "orbit",
    "Make a poster",
    "A motion and print tool for a festival identity.",
    "A festival ad may first appear halfway through a loop. Which frame should carry the event name? Every one.",
    "Reserving a title band costs image area. It also lets the forms change shape and density without crossing a single character.",
    "Type a long festival name, switch from Halo to Fold and drag the time control. Export a frame to check the margins.",
    "Each export is one 1080 × 1350 PNG. The moving version runs in the editor. Check longer titles at thumbnail size.",
  ],
];
const launch = (i) =>
  '<a class="pill green" href="/' +
  projects[i][0] +
  '/">' +
  projects[i][1] +
  " <span>↗</span></a>";
const shot = (i) =>
  '<img decoding="async" class="shot" alt="' +
  studies[i].title +
  ' live interface" src="/assets/' +
  projects[i][0] +
  '-live.webp">';
function showWork(filter) {
  $(".grid").innerHTML = studies
    .map((s, i) =>
      filter === "All" || filter === s.type
        ? '<article class="card"><button class="cover" data-id="' +
          i +
          '" aria-label="Read ' +
          s.title +
          ' case study">' +
          visual(i) +
          "</button><small>0" +
          (i + 1) +
          " / " +
          s.tag +
          "</small><h3>" +
          s.title +
          "</h3><p>" +
          projects[i][2] +
          '</p><div class="launch">' +
          launch(i) +
          '<button data-id="' +
          i +
          '">Case study →</button></div></article>'
        : "",
    )
    .join("");
}

function lab(i) {
  rubric(i);
  const s = studies[i];
  $("#compare").innerHTML =
    visual(i, false) +
    visual(i, true) +
    '<div class="bar"></div><input type="range" aria-label="Draft visibility" value="46">';
  $("#compare input").oninput = (e) =>
    $("#compare").style.setProperty("--split", e.target.value + "%");
  $("#compare").style.removeProperty("--split");
  $("#notes").innerHTML =
    "<h3>" +
    s.title +
    " / The brief</h3><p>" +
    s.brief +
    "</p>" +
    s.notes
      .map(
        ([name, state, copy], n) =>
          "<details " +
          (!n ? "open" : "") +
          "><summary>" +
          name +
          "<span>" +
          state +
          "</span></summary><p>" +
          copy +
          "</p></details>",
      )
      .join("");
}
function bind(selector, fn) {
  const buttons = document.querySelectorAll(selector + " button");
  buttons.forEach(
    (button, i) =>
      (button.onclick = () => {
        buttons.forEach((b) => {
          b.classList.toggle("active", b === button);
          b.setAttribute("aria-pressed", b === button);
        });
        fn(i, button.textContent);
      }),
  );
  buttons[0].click();
}
bind("#work .filters", (_, name) => showWork(name));

let figure = 0;
function change(step) {
  figure = (figure + step + 3) % 3;
  $(".art").innerHTML =
    figure === 0
      ? '<img src="assets/knot.webp" alt="Chrome knot">'
      : figure === 1
        ? orbit(false)
        : art(0);
  $("#figure").textContent = "0" + (figure + 1) + " / 03";
}
$("#prev").onclick = () => change(-1);
$("#next").onclick = () => change(1);
const modal = $("dialog"),
  content = $("#content");
let timer;
$("#close").onclick = () => modal.close();
modal.onclose = () => {
  clearInterval(timer);
  content.innerHTML = "";
};
function openView(html) {
  content.innerHTML = html;
  modal.showModal();
  modal.scrollTop = 0;
}
$(".grid").onclick = (e) => {
  const card = e.target.closest("[data-id]");
  if (!card) return;
  const i = +card.dataset.id,
    s = studies[i],
    p = projects[i];
  openView(
    "<small>Concept study / 0" +
      (i + 1) +
      "</small><h2>" +
      s.title +
      '</h2><div class="caselead"><p>' +
      p[2] +
      "</p>" +
      launch(i) +
      "</div>" +
      shot(i) +
      "<h3>The brief</h3><p>" +
      s.brief +
      "</p><h3>The design problem</h3><p>" +
      p[3] +
      "</p><h3>The revision</h3><p>" +
      s.decision +
      "</p><p>" +
      p[4] +
      '</p><div class="exercise"><small>Try it yourself</small><p>' +
      p[5] +
      "</p>" +
      launch(i) +
      "</div><h3>Scope</h3><p>" +
      p[6] +
      '</p><button id="inspect" class="pill">Compare versions ↓</button>',
  );
  $("#inspect").onclick = () => {
    modal.close();
    $("#tabs").children[i].click();
    location.hash = "lab";
    $("#lab").scrollIntoView();
  };
};
$("#play").onclick = () => {
  openView(
    '<small>Codesign / Showreel</small><div id="screen"></div><input aria-label="Showreel position" class="reelbar" type="range" min="0" max="179" value="0"><div class="heading"><button id="toggle">Ⅱ Pause</button><span id="time"></span></div>',
  );
  let running = true,
    frame = -1,
    last = performance.now(),
    position = 0;
  const slider = $(".reelbar");
  function render() {
    const t = +slider.value,
      f = Math.floor(t / 30),
      i = Math.floor(f / 2);
    if (frame !== f) {
      frame = f;
      $("#screen").innerHTML =
        (f % 2 ? '<div class="visual">' + shot(i) + "</div>" : visual(i)) +
        '<div class="launch"><h3>0' +
        (i + 1) +
        " / " +
        studies[i].title +
        "</h3>" +
        launch(i) +
        "</div>";
    }
    const img = $("#screen img");
    if (img && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      img.style.transform =
        "scale(" + (1 + (29 - (t % 30)) * (f % 2 ? 0.002 : 0.009)) + ")";
    $("#time").textContent =
      "00:" + String(Math.floor(t / 10)).padStart(2, "0") + " / 00:18";
  }
  slider.oninput = () => {
    position = +slider.value;
    render();
  };
  $("#toggle").onclick = () => {
    running = !running;
    $("#screen").classList.toggle("paused", !running);
    $("#toggle").textContent = running ? "Ⅱ Pause" : "▶ Play";
  };
  render();
  timer = setInterval(() => {
    const now = performance.now();
    if (running) {
      position = (position + (now - last) / 100) % 180;
      slider.value = Math.floor(position);
      render();
    }
    last = now;
  }, 50);
};
$("#comment").oninput = (e) => (comments[active] = e.target.value);
$("#export").onclick = () => {
  const report = studies
    .map((s, i) =>
      [
        s.title,
        s.brief,
        ...s.notes.map((r) => r.join(" — ")),
        ...checks[i].map((c, n) => (ratings[i][n] ? "[x] " : "[ ] ") + c),
        comments[i],
      ].join("\n"),
    )
    .join("\n\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([report], { type: "text/plain" }));
  link.download = "Codesign-reviews.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

const checks = [
  [
    "Distance reads at a glance",
    "Date is unambiguous",
    "Wordmark clears the eyes",
  ],
  [
    "Jump controls specify seconds",
    "Only one scrubber is visible",
    "Both timestamps stay visible",
  ],
  [
    "Event name stays fixed",
    "Contours move in sequence",
    "Still frame retains identity",
  ],
];
const ratings = checks.map(() => [false, false, false]);
function rubric(i) {
  active = i;
  $("#comment").value = comments[i];
  const total = () =>
    ($("#total").textContent =
      ratings[i].filter(Boolean).length + " / 3 requirements met");
  $("#criteria").innerHTML = checks[i]
    .map(
      (text, n) =>
        '<label><input type="checkbox" ' +
        (ratings[i][n] ? "checked" : "") +
        ">" +
        text +
        "</label>",
    )
    .join("");
  document.querySelectorAll("#criteria input").forEach(
    (box, n) =>
      (box.onchange = () => {
        ratings[i][n] = box.checked;
        total();
      }),
  );
  total();
}

let active = 0;
const comments = ["", "", ""];
bind("#tabs", lab);
