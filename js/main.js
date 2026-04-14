Papa.parse("data/pollution.csv", {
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
    const height = 0.5 + ((aqi - minAQI) / range) * 5.5;

    const category = row["AQI Category"] || "";
    let color = "#7e0023";
    if (category === "Good")                             color = "#00e400";
    else if (category === "Moderate")                    color = "#ffff00";
    else if (category === "Unhealthy for Sensitive Groups") color = "#ff7e00";
    else if (category === "Unhealthy")                   color = "#ff0000";
    else if (category === "Very Unhealthy")              color = "#8f3f97";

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

function buildScene(data) {
  const scene = document.querySelector("a-scene");
  const spacing = 2.5;
  const totalWidth = (data.length - 1) * spacing;

  data.forEach((row, i) => {
    const x = parseFloat((-totalWidth / 2 + i * spacing).toFixed(2));
    const y = parseFloat((row.height / 2).toFixed(2));

    const box = document.createElement("a-box");
    box.setAttribute("position", `${x} ${y} -15`);
    box.setAttribute("width", "1.5");
    box.setAttribute("height", `${row.height}`);
    box.setAttribute("depth", "1.5");
    box.setAttribute("color", row.color);
    box.setAttribute("data-city", row.city);
    box.setAttribute("data-aqi", row.aqi);
    box.setAttribute("data-category", row.category);

    scene.appendChild(box);
    addLabel(scene, x, row.city);
    sceneData = data; 
  });

  console.log("Scene built:", data.length, "bars");
}

function addLabel(scene, x, text) {
  const label = document.createElement("a-text");
  label.setAttribute("value", text);
  label.setAttribute("position", `${x} 0.1 -15`);
  label.setAttribute("rotation", "-90 0 0");
  label.setAttribute("align", "center");
  label.setAttribute("color", "#ffffff");
  label.setAttribute("width", "3");
  scene.appendChild(label);
}
let currentMode = "bar";
let sceneData = [];

function toggleChart() {
  currentMode = currentMode === "bar" ? "scatter" : "bar";
  document.getElementById("toggleBtn").textContent =
    currentMode === "bar" ? "Switch to Scatter" : "Switch to Bar";
  rebuildChart();
}

function rebuildChart() {
  // Remove existing bars/spheres
  document.querySelectorAll("a-box, a-sphere, a-text").forEach(el => el.remove());

  const scene = document.querySelector("a-scene");
  const spacing = 2.5;
  const totalWidth = (sceneData.length - 1) * spacing;

  sceneData.forEach((row, i) => {
    const x = parseFloat((-totalWidth / 2 + i * spacing).toFixed(2));

    if (currentMode === "bar") {
      const y = parseFloat((row.height / 2).toFixed(2));
      const box = document.createElement("a-box");
      box.setAttribute("position", `${x} ${y} -15`);
      box.setAttribute("width", "1.5");
      box.setAttribute("height", `${row.height}`);
      box.setAttribute("depth", "1.5");
      box.setAttribute("color", row.color);
      box.setAttribute("data-city", row.city);
      box.setAttribute("data-aqi", row.aqi);
      scene.appendChild(box);
      addLabel(scene, x, row.city);
    } else {
      const y = parseFloat(row.height.toFixed(2));
      const sphere = document.createElement("a-sphere");
      sphere.setAttribute("position", `${x} ${y} -15`);
      sphere.setAttribute("radius", "0.6");
      sphere.setAttribute("color", row.color);
      sphere.setAttribute("data-city", row.city);
      sphere.setAttribute("data-aqi", row.aqi);
      scene.appendChild(sphere);
      addLabel(scene, x, row.city);
    }
  });
}