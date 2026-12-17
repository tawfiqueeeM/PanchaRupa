// Camera framing only: these bounds cover the accessible factory bays, not
// process dimensions or calibrated equipment specifications.
export const ROOM_FRAME_BOUNDS = Object.freeze({
  intake: {halfWidth: 4.05, rear: -4.5, front: 4.5, top: 3.5},
  withering: {halfWidth: 4.05, rear: -4.5, front: 4.5, top: 3.4},
  rolling: {halfWidth: 6.10, rear: -3.75, front: 3.75, top: 3.3},
  dryer: {halfWidth: 4.05, rear: -4.5, front: 4.5, top: 4.9},
  sorting: {halfWidth: 4.05, rear: -4.5, front: 4.5, top: 3.4},
  warehouse: {halfWidth: 4.05, rear: -4.5, front: 4.5, top: 3.4},
});

export const isPortraitRoomFrame = (aspect) => aspect < 0.85;

export function roomCameraPose(station, aspect, verticalFov, zoom = 1) {
  const {cameraOffset: eye, lookAtOffset: target} = station;
  const bounds = ROOM_FRAME_BOUNDS[station.id];
  if (!bounds || !isPortraitRoomFrame(aspect)) return {eye, target};

  // Dolly back, rather than using a very wide-angle lens that distorts equipment.
  // All room cameras face along -Z, so test the full bay's near and far corners.
  const pitch = Math.max(0.43, Math.atan2(eye.y - target.y, eye.z - target.z));
  const rise = Math.sin(pitch);
  const run = Math.cos(pitch);
  const tangent = Math.tan(verticalFov * Math.PI / 360) / zoom;
  const tangentX = tangent * aspect;
  let distance = Math.hypot(eye.y - target.y, eye.z - target.z);
  for (const z of [bounds.rear, bounds.front]) {
    for (const height of [0, bounds.top]) {
      const y = height - target.y;
      const towardEye = y * rise + z * run;
      const aboveTarget = y * run - z * rise;
      distance = Math.max(distance, towardEye + Math.max(
        bounds.halfWidth / (tangentX * 0.9),
        Math.abs(aboveTarget) / (tangent * 0.78),
      ));
    }
  }

  return {
    eye: {x: target.x, y: target.y + rise * distance, z: target.z + run * distance},
    target,
  };
}
