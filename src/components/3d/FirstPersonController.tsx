import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { LAB_SCREENS } from '../../data/portfolioData';
import { ScreenId } from '../../types/lab';
import {
  getCameraZForStop,
  PLAYER_EYE_HEIGHT,
  TOTAL_SCROLL_STOPS,
} from './labConstants';
import { soundEngine } from '../../audio/soundEngine';

interface FirstPersonControllerProps {
  enabled: boolean;
  nameGateLocked: boolean;
  scrollIndex: number; // 0..7 = Doors 01..08, 8 = Final Exit Door
  maxUnlockedStop: number; // Cannot advance past the current door until its screen is broken!
  onBlockedAdvance: () => void;
  onScrollIndexChange: (nextIndex: number) => void;
  hitMeshesRef: React.MutableRefObject<Map<string, THREE.Object3D>>;
  exitDoorMeshRef: React.MutableRefObject<THREE.Object3D | null>;
  muzzleWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  onTargetChange: (screenId: ScreenId | null) => void;
  onExitDoorTargetChange: (targeted: boolean) => void;
  onFireScreen: (screenId: ScreenId, start: [number, number, number], target: [number, number, number]) => void;
  onExitLab: () => void;
  onPointerLockChange: (locked: boolean) => void;
  mobileMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  mobileFireTriggerRef: React.MutableRefObject<number>;
  mobileLookDeltaRef: React.MutableRefObject<{ dx: number; dy: number }>;
}

/**
 * Straight-forward (-Z) door-by-door first-person controller:
 * - While Name Gate is locked: holds camera right in front of the rotating central
 *   pillar & Entry Door underneath it (movement, scrolling, and firing are locked).
 * - After Name Gate is submitted: mouse-wheel scrolling (or touch/buttons) glides the
 *   gun man straight forward through the Entry Door -> Door 01 -> Door 02 -> ... -> Door 08
 *   -> Final Exit Door ("Thanks for Exploring").
 * - Clicking any screen fires the gloved first-person energy gun from its barrel tip!
 */
export function FirstPersonController({
  enabled,
  nameGateLocked,
  scrollIndex,
  maxUnlockedStop,
  onBlockedAdvance,
  onScrollIndexChange,
  hitMeshesRef,
  exitDoorMeshRef,
  muzzleWorldPosRef,
  onTargetChange,
  onExitDoorTargetChange,
  onFireScreen,
  onExitLab,
  mobileFireTriggerRef,
  mobileLookDeltaRef,
}: FirstPersonControllerProps) {
  const { camera, gl } = useThree();
  const yawRef = useRef(0);
  const pitchRef = useRef(0.16);
  const targetZRef = useRef(11.4);
  const targetPitchRef = useRef(0.16);
  const isGlidingRef = useRef(true);
  const isDraggingRef = useRef(false);
  const lastDragPosRef = useRef({ x: 0, y: 0 });
  const dragDistanceRef = useRef(0);
  const scrollCooldownRef = useRef(0);
  const lastScrollIndexRef = useRef(-1);
  const currentTargetRef = useRef<ScreenId | null>(null);
  const currentHitPointRef = useRef<THREE.Vector3 | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const centerNdcRef = useRef(new THREE.Vector2(0, 0));
  const lastMobileFireRef = useRef(0);

  // Initialize camera facing straight at the rotating central pillar & Entry Door below it
  useEffect(() => {
    camera.position.set(0, PLAYER_EYE_HEIGHT, 11.4);
    camera.rotation.order = 'YXZ';
    yawRef.current = 0;
    pitchRef.current = 0.08;
    targetZRef.current = 11.4;
    targetPitchRef.current = 0.08;
    camera.rotation.set(0.08, 0, 0);
  }, [camera]);

  // Move straight forward (-Z) to the active door stop whenever Name Gate unlocks or scrollIndex changes
  useEffect(() => {
    if (nameGateLocked) {
      targetZRef.current = 11.4;
      targetPitchRef.current = 0.08;
      yawRef.current = 0;
      isGlidingRef.current = true;
      lastScrollIndexRef.current = -1;
      onExitDoorTargetChange(false);
      return;
    }

    if (scrollIndex === lastScrollIndexRef.current) return;
    lastScrollIndexRef.current = scrollIndex;
    targetZRef.current = getCameraZForStop(scrollIndex);
    // Point crosshair straight at the center of the BIG screen right above the door!
    targetPitchRef.current = scrollIndex >= LAB_SCREENS.length ? 0.18 : 0.23;
    yawRef.current = 0;
    isGlidingRef.current = true;
    onExitDoorTargetChange(scrollIndex >= LAB_SCREENS.length);
    soundEngine.playFootstep();
  }, [nameGateLocked, scrollIndex, onExitDoorTargetChange]);

  // Mouse-wheel scroll moves straight forward / backward door-by-door
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!enabled || nameGateLocked) return;
      if ((e.target as HTMLElement)?.closest('.holo-scroll')) return;
      if (Math.abs(e.deltaY) < 8) return;

      const now = performance.now();
      if (now - scrollCooldownRef.current < 360) return;
      scrollCooldownRef.current = now;

      const dir = e.deltaY > 0 ? 1 : -1;
      const next = Math.max(0, Math.min(TOTAL_SCROLL_STOPS - 1, scrollIndex + dir));
      if (next > maxUnlockedStop) {
        onBlockedAdvance();
        return;
      }
      if (next !== scrollIndex) {
        onScrollIndexChange(next);
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [enabled, nameGateLocked, scrollIndex, maxUnlockedStop, onBlockedAdvance, onScrollIndexChange]);

  // Drag-to-look + direct click-to-fire on screen or click-to-exit on final Exit Door
  useEffect(() => {
    const dom = gl.domElement;

    const getMuzzleStart = (): [number, number, number] => {
      const m = muzzleWorldPosRef.current;
      return [m.x, m.y, m.z];
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!enabled || nameGateLocked || e.button !== 0 || e.target !== dom) return;
      isDraggingRef.current = true;
      dragDistanceRef.current = 0;
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!enabled || nameGateLocked || !isDraggingRef.current) return;
      const dx = e.clientX - lastDragPosRef.current.x;
      const dy = e.clientY - lastDragPosRef.current.y;
      dragDistanceRef.current += Math.abs(dx) + Math.abs(dy);
      yawRef.current = Math.max(-0.55, Math.min(0.55, yawRef.current - dx * 0.0038));
      pitchRef.current = Math.max(-0.22, Math.min(0.55, pitchRef.current - dy * 0.0034));
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = (e: MouseEvent) => {
      if (!enabled || nameGateLocked || e.button !== 0) return;
      const wasClick = dragDistanceRef.current < 10;
      isDraggingRef.current = false;
      if (e.target !== dom || !wasClick) return;

      try {
        const rect = dom.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        const meshes = Array.from(hitMeshesRef.current.values());
        if (exitDoorMeshRef.current) meshes.push(exitDoorMeshRef.current);
        raycasterRef.current.setFromCamera(ndc, camera);
        const hits = raycasterRef.current.intersectObjects(meshes, false);
        if (hits.length > 0) {
          if (hits[0].object.userData.isExitDoor) {
            onExitLab();
            return;
          }
          const sid = hits[0].object.userData.screenId as ScreenId;
          const hitPt = hits[0].point;
          onTargetChange(sid);
          currentTargetRef.current = sid;
          currentHitPointRef.current = hitPt.clone();
          onFireScreen(sid, getMuzzleStart(), [hitPt.x, hitPt.y, hitPt.z]);
          return;
        }
      } catch {
        // ignore
      }

      if (currentTargetRef.current && currentHitPointRef.current) {
        const pt = currentHitPointRef.current;
        onFireScreen(currentTargetRef.current, getMuzzleStart(), [pt.x, pt.y, pt.z]);
      }
    };

    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [camera, enabled, nameGateLocked, exitDoorMeshRef, gl.domElement, hitMeshesRef, muzzleWorldPosRef, onExitLab, onFireScreen, onTargetChange]);

  // ArrowUp/ArrowDown / W/S also step straight forward/back along the corridor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!enabled || nameGateLocked) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        const next = Math.min(TOTAL_SCROLL_STOPS - 1, scrollIndex + 1);
        if (next > maxUnlockedStop) {
          onBlockedAdvance();
          return;
        }
        if (next !== scrollIndex) onScrollIndexChange(next);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        const next = Math.max(0, scrollIndex - 1);
        if (next !== scrollIndex) onScrollIndexChange(next);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, nameGateLocked, scrollIndex, maxUnlockedStop, onBlockedAdvance, onScrollIndexChange]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);

    // Mobile subtle look adjustment
    if (enabled && !nameGateLocked && (mobileLookDeltaRef.current.dx !== 0 || mobileLookDeltaRef.current.dy !== 0)) {
      yawRef.current = Math.max(-0.55, Math.min(0.55, yawRef.current - mobileLookDeltaRef.current.dx * 0.0045));
      pitchRef.current = Math.max(-0.22, Math.min(0.55, pitchRef.current - mobileLookDeltaRef.current.dy * 0.004));
      mobileLookDeltaRef.current.dx = 0;
      mobileLookDeltaRef.current.dy = 0;
    }

    // Smooth straight-forward glide along -Z
    const alpha = Math.min(1, dt * 3.4);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, alpha);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, PLAYER_EYE_HEIGHT, alpha);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZRef.current, alpha);

    if (isGlidingRef.current) {
      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitchRef.current, alpha);
      if (Math.abs(camera.position.z - targetZRef.current) < 0.08) {
        isGlidingRef.current = false;
      }
    }

    camera.rotation.set(pitchRef.current, yawRef.current, 0);

    // Mobile fire button
    if (enabled && !nameGateLocked && mobileFireTriggerRef.current !== lastMobileFireRef.current) {
      lastMobileFireRef.current = mobileFireTriggerRef.current;
      const activeScreen = LAB_SCREENS[scrollIndex];
      if (activeScreen) {
        const m = muzzleWorldPosRef.current;
        const target = currentHitPointRef.current
          ? currentHitPointRef.current.clone()
          : new THREE.Vector3(0, 5.65, getCameraZForStop(scrollIndex) - 9.4);
        onFireScreen(activeScreen.id, [m.x, m.y, m.z], [target.x, target.y, target.z]);
      }
    }

    // Center raycast for targeting glow
    if (enabled && !nameGateLocked) {
      const meshes = Array.from(hitMeshesRef.current.values());
      raycasterRef.current.setFromCamera(centerNdcRef.current, camera);
      const hits = raycasterRef.current.intersectObjects(meshes, false);
      const hit = hits.length > 0 ? hits[0] : null;
      const newTarget = hit ? (hit.object.userData.screenId as ScreenId) : null;
      currentHitPointRef.current = hit ? hit.point.clone() : null;

      if (newTarget !== currentTargetRef.current) {
        currentTargetRef.current = newTarget;
        onTargetChange(newTarget);
        if (newTarget) soundEngine.playTargetLock();
      }
    }
  });

  return null;
}
