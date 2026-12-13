/**
 * TIYAS LAB — Straight-Forward Door-by-Door Corridor Constants
 * Single source of truth ensuring:
 * 1. Entry Hub holds the exact same rotating central energy pillar at (0, 0, 0)
 *    with a glowing futuristic Entry Door right below/in front of it.
 * 2. Entering the mandatory name unlocks the door and lets the visitor scroll
 *    straight forward (-Z) through Doors 01 → 08, each with a big screen above it.
 * 3. Stop 8 (final door at the end of the corridor) shows "Thanks for Exploring".
 */
export const LAB_RADIUS = 16;
export const LAB_HEIGHT = 11;
export const PILLAR_CORE_RADIUS = 1.35;
export const PILLAR_GLASS_RADIUS = 2.05;
export const PILLAR_BASE_RADIUS = 2.85;

export const SCREEN_MOUNT_RADIUS = 15.1;
export const SCREEN_WIDTH = 4.2;
export const SCREEN_HEIGHT = 2.75;
export const SCREEN_CENTER_Y = 3.05;

export const PLAYER_EYE_HEIGHT = 1.95;
export const PLAYER_MIN_RADIUS = 3.7;
export const PLAYER_MAX_RADIUS = 13.4;
export const CAMERA_ORBIT_RADIUS = 7.4;
export const PLAYER_START_POS: [number, number, number] = [0, PLAYER_EYE_HEIGHT, 11.4];

// Straight-forward corridor layout along -Z
export const CORRIDOR_WIDTH = 13.6;
export const CORRIDOR_HEIGHT = 8.4;
export const DOOR_SPACING = 18;
export const FIRST_DOOR_Z = -18;
export const EXIT_DOOR_Z = FIRST_DOOR_Z - 8 * DOOR_SPACING; // -162 (after Doors 01..08)
export const EXIT_DOOR_ANGLE_DEG = 180;
export const TOTAL_SCROLL_STOPS = 9; // 0..7 = Doors 01..08, 8 = Final Exit Door

export const CORRIDOR_SCREEN_WIDTH = 5.4;
export const CORRIDOR_SCREEN_HEIGHT = 2.65;
export const CORRIDOR_SCREEN_Y = 4.55; // Directly ABOVE each door, perfectly centered in camera view!

export function getDoorZ(index: number): number {
  if (index >= 8) return EXIT_DOOR_Z;
  return FIRST_DOOR_Z - index * DOOR_SPACING;
}

export function getCameraZForStop(index: number): number {
  const doorZ = getDoorZ(index);
  return doorZ + 11.2; // Frames BOTH the door and the big screen right above it cleanly
}

export function getScreenTransform(angleDeg: number): {
  position: [number, number, number];
  rotationY: number;
} {
  const rad = (angleDeg * Math.PI) / 180;
  const x = Math.sin(rad) * SCREEN_MOUNT_RADIUS;
  const z = -Math.cos(rad) * SCREEN_MOUNT_RADIUS;
  const rotationY = Math.atan2(-x, -z);
  return {
    position: [x, SCREEN_CENTER_Y, z],
    rotationY,
  };
}
