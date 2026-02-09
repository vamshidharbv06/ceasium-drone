// ================= CESIUM TOKEN =================
Cesium.Ion.defaultAccessToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.vamshieyJqdGkiOiI5MDZhYWE2MS1hM2IyLTRjMzYtODM1My03MzU4YzYzZmIwNGYiLCJpZCI6MzcwNDg4LCJpYXQiOjE3Njg4MzQ2NDl9.-cUpJ48AAahFj1_F2mnFwKWxnDgcgS0MrxLWRAFANUE";


// ================= VIEWER =================
const viewer = new Cesium.Viewer("cesiumContainer", {
  terrainProvider: Cesium.Terrain.fromWorldTerrain(),
  imageryProvider: new Cesium.IonImageryProvider({
    assetId: 2 // Bing Satellite
  }),
  baseLayerPicker: false,
  animation: false,
  timeline: false
});

viewer.scene.globe.depthTestAgainstTerrain = true;

// ================= HUB LOCATION =================
const HUB_LON = 55.2744;
const HUB_LAT = 25.1972;

const GROUND_HEIGHT = 5;
const CRUISE_HEIGHT = 40; // safe low altitude

// ================= CAMERA =================
viewer.camera.setView({
  destination: Cesium.Cartesian3.fromDegrees(HUB_LON, HUB_LAT, 1200),
  orientation: { pitch: Cesium.Math.toRadians(-40) }
});

// ================= BUILDINGS =================
Cesium.createOsmBuildingsAsync().then(b => {
  viewer.scene.primitives.add(b);
});

// ================= HUB MARKER =================
const hubPosition = Cesium.Cartesian3.fromDegrees(
  HUB_LON,
  HUB_LAT,
  GROUND_HEIGHT
);

viewer.entities.add({
  position: hubPosition,
  point: { pixelSize: 14, color: Cesium.Color.RED },
  label: {
    text: "Drone Hub",
    pixelOffset: new Cesium.Cartesian2(0, -20),
    scale: 0.6
  }
});

// ================= PATH STATE =================
let pathEntity = null;
let destEntity = null;

// ================= CLICK HANDLER =================
const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

handler.setInputAction((click) => {
  const picked = viewer.scene.pickPosition(click.position);
  if (!picked) return;

  if (pathEntity) viewer.entities.remove(pathEntity);
  if (destEntity) viewer.entities.remove(destEntity);

  const destCarto = Cesium.Cartographic.fromCartesian(picked);

  // ================= TAKE OFF =================
  const takeOff = Cesium.Cartesian3.fromDegrees(
    HUB_LON,
    HUB_LAT,
    CRUISE_HEIGHT
  );

  // ================= CITY TURN LOGIC =================
  // Waypoint 1: same longitude as hub, destination latitude
  const turn1 = Cesium.Cartesian3.fromRadians(
    Cesium.Math.toRadians(HUB_LON),
    destCarto.latitude,
    CRUISE_HEIGHT
  );

  // Waypoint 2: destination longitude & latitude
  const turn2 = Cesium.Cartesian3.fromRadians(
    destCarto.longitude,
    destCarto.latitude,
    CRUISE_HEIGHT
  );

  // ================= LANDING =================
  const landing = Cesium.Cartesian3.fromRadians(
    destCarto.longitude,
    destCarto.latitude,
    GROUND_HEIGHT
  );

  // ================= DEST MARKER =================
  destEntity = viewer.entities.add({
    position: landing,
    point: { pixelSize: 12, color: Cesium.Color.CYAN },
    label: {
      text: "Destination",
      pixelOffset: new Cesium.Cartesian2(0, -20),
      scale: 0.6
    }
  });

  // ================= TURN-BASED DRONE PATH =================
  pathEntity = viewer.entities.add({
    polyline: {
      positions: [
        hubPosition, // ground
        takeOff,     // vertical takeoff
        turn1,       // first corridor
        turn2,       // second corridor (turn)
        landing      // vertical landing
      ],
      width: 5,
      material: Cesium.Color.YELLOW
    }
  });

}, Cesium.ScreenSpaceEventType.LEFT_CLICK);
