import { ATC_STATE } from "../core/atcState.js";
import { createViewer } from "./viewerBase.js";

const viewer = createViewer("cesiumContainer");

setInterval(() => {
  viewer.entities.removeAll();

  Object.values(ATC_STATE.drones).forEach(d => {
    viewer.entities.add({
      position: Cesium.Cartesian3.fromDegrees(d.lon, d.lat, d.alt),
      point: { pixelSize: 12, color: Cesium.Color.RED }
    });
  });

  ATC_STATE.conflicts.forEach(c => {
    console.log("Conflict:", c);
  });
}, 1000);
