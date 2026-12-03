// CSS rotates a north-pointing arrow clockwise. Three.js looks along local -Z.
export function waypointBearing(position, target, cameraYaw) {
  return Math.atan2(target.x-position.x, position.z-target.z) + cameraYaw;
}
