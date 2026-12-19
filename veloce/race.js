const $ = (s) => document.querySelector(s),
  pad = (n) => String(n).padStart(2, "0");
const elapsed = (s) =>
  (s >= 3600
    ? Math.floor(s / 3600) + ":" + pad(Math.floor(s / 60) % 60)
    : Math.floor(s / 60)) +
  ":" +
  pad(s % 60);
const local = (s) =>
  pad(Math.floor(s / 3600) % 24) +
  ":" +
  pad(Math.floor(s / 60) % 60) +
  ":" +
  pad(s % 60) +
  (s >= 86400 ? " (+1 day)" : "");
function clock(id) {
  const [h, m] = $(id).value.split(":").map(Number);
  return h * 3600 + m * 60;
}
let plan = "";
const segments = [
  "Start",
  "Arcade",
  "Arcade",
  "Canal",
  "Canal",
  "Bridge",
  "Gardens",
  "Gardens",
  "Market",
  "Finish",
];
function calc() {
  const pace = +$("#pace").value,
    start = clock("#start"),
    walk = parseInt($("#walk").value) * 60;
  let train = clock("#train");
  const delta = [0, 10, -10][$("#strategy").selectedIndex];
  $("#speed").textContent = elapsed(pace) + " /km";
  $("#pace").style.setProperty("--pct", (pace - 180) / 5.4 + "%");
  $("#pace").setAttribute("aria-valuetext", elapsed(pace) + " per kilometre");
  const rows = segments.map((name, i) => [
    pad(i + 1),
    name,
    [3, 4, 6, 7].includes(i) ? "Low" : "Lit",
    elapsed(pace + (i < 5 ? delta : -delta)),
    elapsed(pace * (i + 1) + delta * Math.min(i + 1, 9 - i)),
  ]);
  $("#splits").innerHTML = rows
    .map(
      (r) =>
        '<div class="row">' +
        r
          .map(
            (v) =>
              '<span class="' +
              (v === "Low" ? "low" : "") +
              '">' +
              v +
              "</span>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  $("[role=status]").textContent = "";
  const invalid = !Number.isFinite(start + train);
  $("#copy").disabled = $("#download").disabled = invalid;
  if (invalid) {
    $("#finish").textContent =
      $("#duration").textContent =
      $("#arrival").textContent =
        "—";
    $("#buffer").textContent = "Enter both times to calculate a plan.";
    return;
  }
  if (start >= 64800 && train < 21600) train += 86400;
  const finish = start + pace * 10,
    arrival = finish + walk,
    diff = train - arrival;
  const message =
    diff > 0
      ? elapsed(diff) +
        " before departure" +
        (diff < 300 ? " · tight connection" : "")
      : diff === 0
        ? "No buffer · arrival at departure. Plan another ride."
        : "Train missed by " + elapsed(-diff) + " · plan another ride.";
  $("#finish").innerHTML = local(finish).replace(
    " (+1 day)",
    "<small>Next day</small>",
  );
  $("#arrival").textContent = local(arrival);
  $("#duration").textContent = elapsed(10 * pace);
  $("#buffer").textContent = message;
  plan = [
    "VELOCE / 10K — sample course",
    "Start " +
      local(start) +
      " • " +
      elapsed(pace) +
      "/km • " +
      $("#strategy").value,
    "Finish " + local(finish) + " • Total " + elapsed(10 * pace),
    "Walk " +
      walk / 60 +
      " min • Station " +
      local(arrival) +
      " • Train " +
      local(train),
    message,
    "",
    "KM / Section / Light / Pace / Elapsed",
    ...rows.map((r) => r.join(" / ")),
  ].join("\n");
}
document.querySelectorAll("input,select").forEach((el) => (el.oninput = calc));
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(plan);
    $("[role=status]").textContent = "Plan copied.";
  } catch {
    $("[role=status]").textContent =
      "Clipboard unavailable. Download the plan instead.";
  }
};
$("#download").onclick = () => {
  const a = document.createElement("a");
  a.download = "veloce-10k.txt";
  a.href = URL.createObjectURL(new Blob([plan], { type: "text/plain" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("[role=status]").textContent = "Race plan exported.";
};
calc();
