// ── Global state ──────────────────────────────────────────────
let currentMode = "bar";
let sceneData   = [];
let tooltipTimer = null;

// ── Indian city AQI data (March 2026) ────────────────────────
const CITY_DATA = [
  { city:"Delhi",      state:"Delhi",          aqi:312, category:"Hazardous",                      pm25:180, pm10:290, no2:98,  main:"PM2.5", tip:"Avoid all outdoor activity. Use N95 mask." },
  { city:"Ghaziabad",  state:"Uttar Pradesh",  aqi:278, category:"Very Unhealthy",                 pm25:156, pm10:245, no2:82,  main:"PM2.5", tip:"Stay indoors. Run air purifier." },
  { city:"Patna",      state:"Bihar",          aqi:245, category:"Very Unhealthy",                 pm25:138, pm10:198, no2:71,  main:"PM2.5", tip:"Limit outdoor exposure. Wear mask." },
  { city:"Lucknow",    state:"Uttar Pradesh",  aqi:198, category:"Unhealthy",                      pm25:112, pm10:178, no2:65,  main:"PM10",  tip:"Sensitive groups stay indoors." },
  { city:"Kolkata",    state:"West Bengal",    aqi:187, category:"Unhealthy",                      pm25:98,  pm10:165, no2:58,  main:"PM2.5", tip:"Avoid prolonged outdoor activity." },
  { city:"Kanpur",     state:"Uttar Pradesh",  aqi:176, category:"Unhealthy",                      pm25:94,  pm10:158, no2:54,  main:"PM10",  tip:"Reduce outdoor exercise." },
  { city:"Varanasi",   state:"Uttar Pradesh",  aqi:165, category:"Unhealthy",                      pm25:88,  pm10:145, no2:49,  main:"PM2.5", tip:"Use mask outdoors." },
  { city:"Jaipur",     state:"Rajasthan",      aqi:142, category:"Unhealthy for Sensitive Groups", pm25:76,  pm10:128, no2:44,  main:"PM2.5", tip:"Elderly limit outdoor time." },
  { city:"Mumbai",     state:"Maharashtra",    aqi:134, category:"Unhealthy for Sensitive Groups", pm25:72,  pm10:118, no2:42,  main:"PM10",  tip:"Sensitive groups limit exposure." },
  { city:"Ahmedabad",  state:"Gujarat",        aqi:118, category:"Unhealthy for Sensitive Groups", pm25:61,  pm10:104, no2:38,  main:"NO2",   tip:"Children avoid outdoor sports." },
  { city:"Hyderabad",  state:"Telangana",      aqi:98,  category:"Moderate",                       pm25:48,  pm10:86,  no2:32,  main:"PM10",  tip:"Air quality acceptable." },
  { city:"Pune",       state:"Maharashtra",    aqi:88,  category:"Moderate",                       pm25:42,  pm10:76,  no2:28,  main:"PM10",  tip:"Moderate air quality today." },
  { city:"Chennai",    state:"Tamil Nadu",     aqi:72,  category:"Moderate",                       pm25:34,  pm10:62,  no2:22,  main:"NO2",   tip:"Generally acceptable conditions." },
  { city:"Bengaluru",  state:"Karnataka",      aqi:58,  category:"Moderate",                       pm25:26,  pm10:48,  no2:18,  main:"PM2.5", tip:"Good conditions for most people." },
  { city:"Mysuru",     state:"Karnataka",      aqi:34,  category:"Good",                           pm25:14,  pm10:28,  no2:11,  main:"PM10",  tip:"Air quality is satisfactory." }
];

// ── Color by AQI category ─────────────────────────────────────
function categoryColor(cat) {
  if (cat === "Good")                             return "#00e400";
  if (cat === "Moderate")                         return "#ffff00";
  if (cat === "Unhealthy for Sensitive Groups")   return "#ff7e00";
  if (cat === "Unhealthy")                        return "#ff0000";
  if (cat === "Very Unhealthy")                   return "#8f3f97";
  return "#7e0023";
}

// ── Build processed data ──────────────────────────────────────
function processData() {
  const maxAQI = Math.max(...CITY_DATA.map(d => d.aqi));
  const minAQI = Math.min(...CITY_DATA.map(d => d.aqi));
  const range  = maxAQI - minAQI || 1;
  return CITY_DATA.map(d => ({
    ...d,
    height: parseFloat((0.8 + ((d.aqi - minAQI) / range) * 5.5).toFixed(2)),
    color:  categoryColor(d.category)
  }));
}

// ── Main entry point ──────────────────────────────────────────
window.addEventListener("load", () => {
  sceneData = processData();
  buildScene(sceneData);
});

// ── Build scene ───────────────────────────────────────────────
function buildScene(data) {
  const scene   = document.querySelector("a-scene");
  const spacing = 2.8;
  const total   = (data.length - 1) * spacing;

  addStars(scene);

  data.forEach((row, i) => {
    const x = parseFloat((-total / 2 + i * spacing).toFixed(2));
    spawnBar(scene, row, x, i);
    spawnLabel(scene, row, x);
    setTimeout(() => spawnParticles(scene, x, row.height, row.color), i * 60 + 1000);
  }); // ← forEach closes HERE, outside the loop

  addAxes(data, spacing);  // ← called once, after loop
  doCameraIntro();         // ← called once, after loop
  console.log("Scene ready:", data.length, "cities");
}

// ── Spawn a bar ───────────────────────────────────────────────
function spawnBar(scene, row, x, i) {
  const el = document.createElement(currentMode === "bar" ? "a-box" : "a-sphere");

  if (currentMode === "bar") {
    el.setAttribute("position", `${x} 0.4 -20`);
    el.setAttribute("width",  "1.8");
    el.setAttribute("height", "0.5");
    el.setAttribute("depth",  "1.8");
    el.setAttribute("animation__rise", `property: height; to: ${row.height}; dur: 900; delay: ${i * 60}; easing: easeOutElastic`);
    el.setAttribute("animation__lift", `property: position; to: ${x} ${(row.height / 2).toFixed(2)} -20; dur: 900; delay: ${i * 60}; easing: easeOutElastic`);
  } else {
    el.setAttribute("position", `${x} ${row.height} -20`);
    el.setAttribute("radius", "0.75");
    el.setAttribute("animation__pop", `property: scale; from: 0.1 0.1 0.1; to: 1 1 1; dur: 600; delay: ${i * 50}; easing: easeOutBack`);
  }

  el.setAttribute("color",    row.color);
  el.setAttribute("material", "metalness: 0.2; roughness: 0.35; shader: standard");
  el.setAttribute("class",    "clickable");

  el.addEventListener("mouseenter", () => el.setAttribute("scale", "1.08 1.08 1.08"));
  el.addEventListener("mouseleave", () => el.setAttribute("scale", "1 1 1"));
  el.addEventListener("click",      () => showTooltip(row));

  scene.appendChild(el);
}

// ── City label below each bar ─────────────────────────────────
function spawnLabel(scene, row, x) {
  const el = document.createElement("a-text");
  el.setAttribute("value",      row.city);
  el.setAttribute("position",   `${x} 0.4 -19`);
  el.setAttribute("rotation",   "0 0 0");
  el.setAttribute("align",      "center");
  el.setAttribute("color",      "black");
  el.setAttribute("width",      "2.8");
  el.setAttribute("wrap-count", "7");
  el.setAttribute("side",       "double");
  el.setAttribute("material",   "shader: flat");
  scene.appendChild(el);
}
// ── Axes ──────────────────────────────────────────────────────
function addAxes(data, spacing) {
  const scene      = document.querySelector("a-scene");
  const total      = (data.length - 1) * spacing;
  const xMid       = 0;
  const xStart     = -total / 2 - 2;
  const axisLength = total + 4;

  const xa = document.createElement("a-box");
  xa.setAttribute("position", `${xMid} 0.02 -20`);
  xa.setAttribute("width",  `${axisLength}`);
  xa.setAttribute("height", "0.05");
  xa.setAttribute("depth",  "0.05");
  xa.setAttribute("color",  "#8899cc");
  scene.appendChild(xa);

  const ya = document.createElement("a-box");
  ya.setAttribute("position", `${xStart} 3 -20`);
  ya.setAttribute("width",  "0.05");
  ya.setAttribute("height", "6");
  ya.setAttribute("depth",  "0.05");
  ya.setAttribute("color",  "#8899cc");
  scene.appendChild(ya);

  const yl = document.createElement("a-text");
  yl.setAttribute("value",    "AQI Level");
  yl.setAttribute("position", `${xStart - 1.8} 3 -19`);
  yl.setAttribute("rotation", "0 0 90");
  yl.setAttribute("align",    "center");
  yl.setAttribute("color",    "#aabbee");
  yl.setAttribute("width",    "8");
  scene.appendChild(yl);

  const title = document.createElement("a-text");
  title.setAttribute("value",    "India Air Quality — March 2026");
  title.setAttribute("position", "0 7.2 -20");
  title.setAttribute("align",    "center");
  title.setAttribute("color",    "#ffffff");
  title.setAttribute("width",    "28");
  scene.appendChild(title);
}

// ── Tooltip ───────────────────────────────────────────────────
function showTooltip(row) {
  playClickSound(row.aqi);
  const box   = document.getElementById("tooltip");
  const emoji = row.aqi > 200 ? "🔴" : row.aqi > 150 ? "🟠" : row.aqi > 100 ? "🟡" : row.aqi > 50 ? "🟢" : "✅";

  document.getElementById("tt-city").textContent  = `${emoji} ${row.city}, ${row.state}`;
  document.getElementById("tt-aqi").textContent   = `AQI: ${row.aqi} — ${row.category}`;
  document.getElementById("tt-pm25").textContent  = `PM2.5: ${row.pm25} µg/m³`;
  document.getElementById("tt-pm10").textContent  = `PM10:  ${row.pm10} µg/m³`;
  document.getElementById("tt-no2").textContent   = `NO₂:   ${row.no2} µg/m³`;
  document.getElementById("tt-main").textContent  = `Main Pollutant: ${row.main}`;
  document.getElementById("tt-tip").textContent   = `💡 ${row.tip}`;
  document.getElementById("tt-date").textContent  = `📅 March 2026 avg`;

  box.style.opacity   = "1";
  box.style.transform = "translateY(0)";

  if (tooltipTimer) clearTimeout(tooltipTimer);
  tooltipTimer = setTimeout(() => {
    box.style.opacity   = "0";
    box.style.transform = "translateY(10px)";
  }, 4000);
}

// ── Toggle bar ↔ scatter ──────────────────────────────────────
function toggleChart() {
  currentMode = currentMode === "bar" ? "scatter" : "bar";
  document.getElementById("toggleBtn").textContent =
    currentMode === "bar" ? "🔀 Scatter View" : "📊 Bar View";

  document.querySelectorAll("a-box.clickable, a-sphere.clickable, a-text").forEach(el => el.remove());

  const scene   = document.querySelector("a-scene");
  const spacing = 2.8;
  const total   = (sceneData.length - 1) * spacing;

  sceneData.forEach((row, i) => {
    const x = parseFloat((-total / 2 + i * spacing).toFixed(2));
    spawnBar(scene, row, x, i);
    spawnLabel(scene, row, x);
  });
}

// ── Sound on click ────────────────────────────────────────────
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playClickSound(aqi) {
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const freq = Math.max(150, 600 - aqi);
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.6, audioCtx.currentTime + 0.3);
  gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
  osc.type = aqi > 200 ? "sawtooth" : aqi > 100 ? "square" : "sine";
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.4);
}

// ── Particles above bars ──────────────────────────────────────
function spawnParticles(scene, x, height, color) {
  for (let p = 0; p < 6; p++) {
    const particle = document.createElement("a-sphere");
    const offsetX  = (Math.random() - 0.5) * 1.4;
    const offsetZ  = (Math.random() - 0.5) * 1.4;
    const startY   = height + 1.0;
    const endY     = height + 4.0 + Math.random() * 2.5;
    const duration = 1600 + Math.random() * 1400;
    const delay    = p * 200;

    particle.setAttribute("position",  `${x + offsetX} ${startY} ${-20 + offsetZ}`);
    particle.setAttribute("radius",    (0.05 + Math.random() * 0.09).toFixed(2));
    particle.setAttribute("color",     color);
    particle.setAttribute("opacity",   "0");
    particle.setAttribute("material",  "shader: flat");
    particle.setAttribute("animation__up",
      `property: position; to: ${(x + offsetX).toFixed(2)} ${endY.toFixed(2)} ${(-20 + offsetZ).toFixed(2)}; dur: ${duration}; delay: ${delay}; loop: true; dir: alternate; easing: easeInOutSine`);
    particle.setAttribute("animation__fade",
      `property: opacity; from: 0; to: 0.65; dur: ${duration / 2}; delay: ${delay}; loop: true; dir: alternate; easing: easeInOutSine`);
    particle.classList.add("particle");
    scene.appendChild(particle);
  }
}

// ── Camera intro ──────────────────────────────────────────────
function doCameraIntro() {
  const cam = document.querySelector("a-camera");
  cam.setAttribute("position", "0 4 22");
  cam.setAttribute("animation",
    "property: position; to: 0 4 8; dur: 2200; easing: easeOutCubic");
}

// ── Starfield ─────────────────────────────────────────────────
function addStars(scene) {
  for (let s = 0; s < 120; s++) {
    const star = document.createElement("a-sphere");
    const x    = (Math.random() - 0.5) * 120;
    const y    = 5 + Math.random() * 30;
    const z    = -30 - Math.random() * 60;
    const r    = (0.03 + Math.random() * 0.08).toFixed(2);
    star.setAttribute("position", `${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}`);
    star.setAttribute("radius",   r);
    star.setAttribute("color",    "#ffffff");
    star.setAttribute("material", "shader: flat; opacity: 0.8");
    star.setAttribute("animation",
      `property: opacity; from: 0.2; to: 0.9; dur: ${1000 + Math.random() * 2000}; loop: true; dir: alternate; easing: easeInOutSine`);
    scene.appendChild(star);
  }
}