Papa.parse("assets/data/pollution.csv", {
  download: true,
  header: true,
  complete: function(results) {
    const data = results.data
      .filter(row => row["City"] && row["AQI Value"] && !isNaN(parseFloat(row["AQI Value"])));

    console.log("Valid rows:", data.length);
    processData(data);
  }
});

function processData(data) {
  const aqiValues = data.map(r => parseFloat(r["AQI Value"]));
  const maxAQI = Math.max(...aqiValues);
  const minAQI = Math.min(...aqiValues);
  const range = maxAQI - minAQI || 1;

  const processed = data.map(row => {
    const aqi = parseFloat(row["AQI Value"]);
    const normalized = (aqi - minAQI) / range;
    const height = 0.5 + normalized * 4.5;
    const color = getColorFromValue(normalized);
    const category = row["AQI Category"] || "";

    return {
      city: row["City"],
      country: row["Country"] || "",
      aqi: aqi,
      category: category,
      height: parseFloat(height.toFixed(2)),
      color: color
    };
  });

  console.log("Heights:", processed.map(p => p.height));
  buildScene(processed);
}

function getColorFromValue(normalizedValue) {
  const clampedValue = Math.max(0, Math.min(1, normalizedValue));

  if (clampedValue <= 0.5) {
    const blend = clampedValue / 0.5;
    const red = Math.round(46 + blend * (255 - 46));
    const green = Math.round(204 + blend * (232 - 204));
    const blue = Math.round(64 - blend * 64);
    return `rgb(${red}, ${green}, ${blue})`;
  }

  const blend = (clampedValue - 0.5) / 0.5;
  const red = 255;
  const green = Math.round(232 - blend * 144);
  const blue = 0;
  return `rgb(${red}, ${green}, ${blue})`;}

function buildScene(data) {
  sceneData = data;
  renderChart(sceneData);
  addAxes(sceneData);
  updateInfoPanel();
  startCityLabelRotation();
  setupZoomControls();
  console.log("Scene built:", data.length, "bars");
}

function renderChart(data) {
  const scene = document.querySelector("a-scene");
  const spacing = 2.5;
  const totalWidth = (data.length - 1) * spacing;
  const visibleIndices = getVisibleLabelIndices(data.length);

  data.forEach((row, i) => {
    const x = parseFloat((-totalWidth / 2 + i * spacing).toFixed(2));

    if (currentMode === "bar") {
      const box = document.createElement("a-box");
      box.setAttribute("position", `${x} 0.25 -15`);
      box.setAttribute("width", "1.5");
      box.setAttribute("height", "0.5");
      box.setAttribute("depth", "1.5");
      box.setAttribute("color", row.color);
      box.setAttribute("material", "metalness: 0.18; roughness: 0.38");
      box.setAttribute("data-city", row.city);
      box.setAttribute("data-aqi", row.aqi);
      box.setAttribute("data-category", row.category);
      box.classList.add("interactive");
      box.setAttribute("animation__rise", `property: height; to: ${row.height}; dur: 900; delay: ${i * 45}; easing: easeOutElastic`);
      box.setAttribute("animation__lift", `property: position; to: ${x} ${(row.height / 2).toFixed(2)} -15; dur: 900; delay: ${i * 45}; easing: easeOutElastic`);
      bindDataPointInteractions(box, row, `${x} ${(row.height + 0.9).toFixed(2)} -15`);
      scene.appendChild(box);
    } else {
      const sphere = document.createElement("a-sphere");
      sphere.setAttribute("position", `${x} ${parseFloat(row.height.toFixed(2))} -15`);
      sphere.setAttribute("radius", "0.6");
      sphere.setAttribute("color", row.color);
      sphere.setAttribute("material", "metalness: 0.1; roughness: 0.28");
      sphere.setAttribute("data-city", row.city);
      sphere.setAttribute("data-aqi", row.aqi);
      sphere.setAttribute("data-category", row.category);
      sphere.classList.add("interactive");
      sphere.setAttribute("animation__pop", `property: scale; from: 0.2 0.2 0.2; to: 1 1 1; dur: 500; delay: ${i * 35}; easing: easeOutBack`);
      bindDataPointInteractions(sphere, row, `${x} ${(row.height + 1.1).toFixed(2)} -15`);
      scene.appendChild(sphere);
    }

    if (visibleIndices.includes(i)) {
      addCityLabel(scene, x, row.city);
    }
  });
}

function addCityLabel(scene, x, text) {
  const label = document.createElement("a-text");
  label.setAttribute("value", formatCityLabel(text));
  label.setAttribute("position", `${x} 0.4 -13.6`);
  label.setAttribute("rotation", "0 0 0");
  label.setAttribute("align", "center");
  label.setAttribute("color", "#ffffff");
  label.setAttribute("width", "3.2");
  label.setAttribute("wrap-count", "8");
  label.setAttribute("side", "double");
  label.setAttribute("opacity", "0");
  label.setAttribute("animation__fade", "property: opacity; from: 0; to: 1; dur: 320; easing: easeOutQuad");
  scene.appendChild(label);
}

function formatCityLabel(text) {
  if (text.length <= 8) {
    return text;
  }
  return `${text.slice(0, 7)}.`;
}

function getVisibleLabelIndices(totalCount) {
  if (totalCount <= getLabelsPerBatch(totalCount)) {
    return Array.from({ length: totalCount }, (_, index) => index);
  }
  return currentVisibleLabelIndices;
}

function getLabelsPerBatch(totalCount) {
  if (totalCount <= 8) {
    return totalCount;
  }
  if (totalCount <= 16) {
    return 4;
  }
  return 5;
}

function startCityLabelRotation() {
  if (labelRotationTimer) {
    clearInterval(labelRotationTimer);
  }

  const labelsPerBatch = getLabelsPerBatch(sceneData.length);
  if (sceneData.length <= labelsPerBatch) {
    currentVisibleLabelIndices = Array.from({ length: sceneData.length }, (_, index) => index);
    return;
  }

  currentVisibleLabelIndices = pickRandomLabelIndices(sceneData.length, labelsPerBatch);
  labelRotationTimer = setInterval(() => {
    currentVisibleLabelIndices = pickRandomLabelIndices(sceneData.length, labelsPerBatch);
    rebuildChart();
  }, 5000);
}

function pickRandomLabelIndices(totalCount, labelsPerBatch) {
  const pool = Array.from({ length: totalCount }, (_, index) => index);

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
  }

  return pool.slice(0, labelsPerBatch).sort((left, right) => left - right);
}

function addAxes(data) {
  const scene = document.querySelector("a-scene");
  const spacing = 2.5;
  const totalWidth = (data.length - 1) * spacing;
  const xStart = parseFloat((-totalWidth / 2 - 1.5).toFixed(2));
  const xMid = parseFloat((-totalWidth / 2 + totalWidth / 2).toFixed(2));
  const xAxisLength = totalWidth + 3;

  const xAxis = document.createElement("a-box");
  xAxis.setAttribute("position", `${xMid} 0.05 -15`);
  xAxis.setAttribute("width", `${xAxisLength}`);
  xAxis.setAttribute("height", "0.06");
  xAxis.setAttribute("depth", "0.06");
  xAxis.setAttribute("color", "#d8e1ff");
  scene.appendChild(xAxis);

  const yAxis = document.createElement("a-box");
  yAxis.setAttribute("position", `${xStart} 2.5 -15`);
  yAxis.setAttribute("width", "0.06");
  yAxis.setAttribute("height", "5");
  yAxis.setAttribute("depth", "0.06");
  yAxis.setAttribute("color", "#d8e1ff");
  scene.appendChild(yAxis);

  const xAxisLabel = document.createElement("a-text");
  xAxisLabel.setAttribute("value", "Cities");
  xAxisLabel.setAttribute("position", `${xMid} 0.95 -13.1`);
  xAxisLabel.setAttribute("align", "center");
  xAxisLabel.setAttribute("color", "#ffffff");
  xAxisLabel.setAttribute("width", "12");
  xAxisLabel.setAttribute("side", "double");
  xAxisLabel.setAttribute("opacity", "0.92");
  scene.appendChild(xAxisLabel);

  const yAxisLabel = document.createElement("a-text");
  yAxisLabel.setAttribute("value", "Normalized AQI");
  yAxisLabel.setAttribute("position", `${xStart - 1.4} 2.5 -13.8`);
  yAxisLabel.setAttribute("rotation", "0 0 90");
  yAxisLabel.setAttribute("align", "center");
  yAxisLabel.setAttribute("color", "#ffffff");
  yAxisLabel.setAttribute("width", "10");
  yAxisLabel.setAttribute("side", "double");
  yAxisLabel.setAttribute("opacity", "0.92");
  scene.appendChild(yAxisLabel);

  [0.5, 1.5, 2.5, 3.5, 4.5, 5.0].forEach(value => {
    const tick = document.createElement("a-box");
    tick.setAttribute("position", `${xStart + 0.22} ${value} -15`);
    tick.setAttribute("width", "0.45");
    tick.setAttribute("height", "0.03");
    tick.setAttribute("depth", "0.03");
    tick.setAttribute("color", "#9fb3ff");
    scene.appendChild(tick);

    const tickLabel = document.createElement("a-text");
    tickLabel.setAttribute("value", value.toFixed(1));
    tickLabel.setAttribute("position", `${xStart - 0.8} ${value} -13.85`);
    tickLabel.setAttribute("align", "right");
    tickLabel.setAttribute("color", "#ffffff");
    tickLabel.setAttribute("width", "5");
    tickLabel.setAttribute("side", "double");
    tickLabel.setAttribute("opacity", "0.88");
    scene.appendChild(tickLabel);
  });
}

function bindDataPointInteractions(entity, row, tooltipPosition) {
  entity.addEventListener("click", () => {
    showTooltip(row);
  });

  entity.addEventListener("mouseenter", () => {
    entity.setAttribute("scale", "1.06 1.06 1.06");
  });

  entity.addEventListener("mouseleave", () => {
    entity.setAttribute("scale", "1 1 1");
  });
}

function showTooltip(row) {
  const tooltip = document.getElementById("dataTooltipOverlay");
  const title = document.getElementById("dataTooltipTitle");
  const body = document.getElementById("dataTooltipBody");
  if (!tooltip || !title || !body) {
    return;
  }

  if (tooltipHideTimer) {
    clearTimeout(tooltipHideTimer);
  }

  title.textContent = row.city;
  body.innerHTML = `AQI: ${row.aqi}<br>${row.category || "Category unavailable"}`;
  tooltip.style.opacity = "1";

  tooltipHideTimer = setTimeout(() => {
    tooltip.style.opacity = "0";
  }, 2000);
}

function setupZoomControls() {
  const scene = document.querySelector("a-scene");
  const camera = document.querySelector("a-camera");
  if (!scene || !camera || scene.dataset.zoomReady === "true") {
    return;
  }

  scene.dataset.zoomReady = "true";

  scene.addEventListener("wheel", event => {
    event.preventDefault();
    const position = camera.getAttribute("position");
    const nextZ = Math.max(4, Math.min(22, position.z + event.deltaY * 0.01));
    camera.setAttribute("position", `${position.x} ${position.y} ${nextZ.toFixed(2)}`);
  }, { passive: false });
}

function updateInfoPanel() {
  const chartModeLabel = document.getElementById("chartModeLabel");
  if (chartModeLabel) {
    chartModeLabel.textContent = `Chart type: ${currentMode === "bar" ? "Bar" : "Scatter"}`;
  }
}

let currentMode = "bar";
let sceneData = [];
let labelRotationTimer = null;
let currentVisibleLabelIndices = [];
let tooltipHideTimer = null;

function toggleChart() {
  currentMode = currentMode === "bar" ? "scatter" : "bar";
  document.getElementById("toggleBtn").textContent =
    currentMode === "bar" ? "Switch to Scatter" : "Switch to Bar";
  updateInfoPanel();
  rebuildChart();
}

function rebuildChart() {
  document.querySelectorAll("a-box, a-sphere, a-text").forEach(el => el.remove());
  renderChart(sceneData);
  addAxes(sceneData);
}
