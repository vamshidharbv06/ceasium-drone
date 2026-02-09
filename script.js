import * as Cesium from "https://cdn.jsdelivr.net/npm/cesium@1.111.0/Build/Cesium/Cesium.js";

// Viewer
const viewer = new Cesium.Viewer("cesiumContainer", {
  terrain: Cesium.Terrain.fromWorldTerrain(),
});

// Load Buildings
const buildings = await Cesium.createOsmBuildingsAsync();
viewer.scene.primitives.add(buildings);

// Camera (change city later)
viewer.scene.camera.setView({
  destination: Cesium.Cartesian3.fromDegrees(78.4867, 17.3850, 400),
});

// ---- STYLING FUNCTIONS ----

function colorByMaterial() {
  buildings.style = new Cesium.Cesium3DTileStyle({
    defines: {
      material: "${feature['building:material']}",
    },
    color: {
      conditions: [
        ["${material} === 'glass'", "color('cyan',0.6)"],
        ["${material} === 'concrete'", "color('gray')"],
        ["true", "color('white')"],
      ],
    },
  });
}

function colorByDistance() {
  const lat = 17.3850;
  const lon = 78.4867;

  buildings.style = new Cesium.Cesium3DTileStyle({
    defines: {
      dist: `distance(vec2(\${feature['cesium#longitude']}, \${feature['cesium#latitude']}), vec2(${lon},${lat}))`,
    },
    color: {
      conditions: [
        ["${dist} < 0.002", "color('red')"],
        ["${dist} < 0.006", "color('yellow')"],
        ["true", "color('green')"],
      ],
    },
  });
}

function highlightResidential() {
  buildings.style = new Cesium.Cesium3DTileStyle({
    color: {
      conditions: [
        ["${feature['building']} === 'residential'", "color('orange',0.8)"],
        ["true", "color('white')"],
      ],
    },
  });
}

// ---- UI BUTTONS ----

document.getElementById("btnMaterial").onclick = colorByMaterial;
document.getElementById("btnDistance").onclick = colorByDistance;
document.getElementById("btnResidential").onclick = highlightResidential;
