import { useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { LAB_SCREENS } from '../../data/portfolioData';
import { ProjectileData, ScreenId } from '../../types/lab';
import { CentralPillar } from './CentralPillar';
import { CircularLabRoom } from './CircularLabRoom';
import { CorridorDoorStation } from './CorridorDoorStation';
import { EnergyProjectile } from './EnergyProjectile';
import { FirstPersonController } from './FirstPersonController';
import { FirstPersonGun } from './FirstPersonGun';
import { ExitDoor } from './ExitDoor';
import { getDoorZ } from './labConstants';

interface LabSceneProps {
  pillarPaused: boolean;
  pillarSpeed: number;
  scrollIndex: number;
  maxUnlockedStop: number;
  onBlockedAdvance: () => void;
  onScrollIndexChange: (nextIndex: number) => void;
  targetedScreen: ScreenId | null;
  exitDoorTargeted: boolean;
  isExiting: boolean;
  nameGateLocked: boolean;
  exploredScreens: Set<ScreenId>;
  breakingScreen: ScreenId | null;
  projectiles: ProjectileData[];
  firePulseCount: number;
  controllerEnabled: boolean;
  dimmed: boolean;
  lowQuality: boolean;
  onTargetChange: (screenId: ScreenId | null) => void;
  onExitDoorTargetChange: (targeted: boolean) => void;
  onFireScreen: (screenId: ScreenId, start: [number, number, number], target: [number, number, number]) => void;
  onExitLab: () => void;
  onProjectileImpact: (projectile: ProjectileData) => void;
  onPointerLockChange: (locked: boolean) => void;
  mobileMoveRef: React.MutableRefObject<{ x: number; y: number }>;
  mobileFireTriggerRef: React.MutableRefObject<number>;
  mobileLookDeltaRef: React.MutableRefObject<{ dx: number; dy: number }>;
}

export function LabScene({
  pillarPaused,
  pillarSpeed,
  scrollIndex,
  maxUnlockedStop,
  onBlockedAdvance,
  onScrollIndexChange,
  targetedScreen,
  exitDoorTargeted,
  isExiting,
  nameGateLocked,
  exploredScreens,
  breakingScreen,
  projectiles,
  firePulseCount,
  controllerEnabled,
  dimmed,
  lowQuality,
  onTargetChange,
  onExitDoorTargetChange,
  onFireScreen,
  onExitLab,
  onProjectileImpact,
  onPointerLockChange,
  mobileMoveRef,
  mobileFireTriggerRef,
  mobileLookDeltaRef,
}: LabSceneProps) {
  const hitMeshesRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const exitDoorMeshRef = useRef<THREE.Object3D | null>(null);
  const muzzleWorldPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0.3, 1.6, 10.6));

  const registerHitMesh = useCallback((id: string, mesh: THREE.Object3D | null) => {
    if (mesh) hitMeshesRef.current.set(id, mesh);
    else hitMeshesRef.current.delete(id);
  }, []);

  const registerDoorMesh = useCallback((mesh: THREE.Object3D | null) => {
    exitDoorMeshRef.current = mesh;
  }, []);

  const targetScreenObj = LAB_SCREENS.find((s) => s.id === targetedScreen);

  return (
    <div
      className="fixed inset-0 transition-all duration-500"
      style={{
        filter: dimmed ? 'brightness(0.42) blur(2px)' : 'brightness(1)',
      }}
    >
      <Canvas
        shadows={!lowQuality}
        dpr={lowQuality ? [1, 1.25] : [1, 2]}
        camera={{ fov: 62, near: 0.1, far: 120, position: [0, 1.95, 11.4] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#020611']} />
        <fog attach="fog" args={['#020611', 30, 74]} />

        {/* Base Cinematic Lighting (bright enough so metallic walls & doors shine cleanly!) */}
        <ambientLight intensity={1.15} color="#cbd5e1" />
        <hemisphereLight args={['#38bdf8', '#1e293b', 1.25]} />
        <directionalLight position={[0, 14, 10]} intensity={1.45} color="#e0f2fe" />

        {/* Entry Hub Circular Room + Exact Same Rotating Central Energy Pillar with Entry Door Below It */}
        <CircularLabRoom />
        <CentralPillar
          paused={pillarPaused}
          speed={pillarSpeed}
          lowQuality={lowQuality}
          entryDoorOpen={!nameGateLocked}
        />

        {/* Straight-Forward Corridor: 8 Individually Color-Coded Doors with Big Screens Directly Above Each Door */}
        <group name="straight-corridor-doors">
          {LAB_SCREENS.map((screen, idx) => (
            <CorridorDoorStation
              key={screen.id}
              screen={screen}
              z={getDoorZ(idx)}
              isTargeted={targetedScreen === screen.id}
              isExplored={exploredScreens.has(screen.id)}
              isBreaking={breakingScreen === screen.id}
              isDoorOpen={scrollIndex > idx || exploredScreens.has(screen.id)}
              lowQuality={lowQuality}
              registerHitMesh={registerHitMesh}
            />
          ))}
        </group>

        {/* Final Exit Door: ONLY appears after ALL 7 sequential doors have been explored! */}
        {maxUnlockedStop >= LAB_SCREENS.length && (
          <ExitDoor
            isHighlighted={exitDoorTargeted || scrollIndex >= LAB_SCREENS.length}
            isExiting={isExiting}
            registerDoorMesh={registerDoorMesh}
          />
        )}

        {/* Fictional Energy Pulse Projectiles launched from gun muzzle */}
        {projectiles.map((p) => (
          <EnergyProjectile key={p.id} projectile={p} onImpact={onProjectileImpact} />
        ))}

        {/* Gloved First-Person Futuristic Energy Gun */}
        <FirstPersonGun
          visible={controllerEnabled || nameGateLocked}
          isTargeted={Boolean(targetedScreen)}
          targetAccent={targetScreenObj?.accent}
          firePulseCount={firePulseCount}
          muzzleWorldPosRef={muzzleWorldPosRef}
        />

        {/* Straight-Forward Scroll Exploration Controller */}
        <FirstPersonController
          enabled={controllerEnabled}
          nameGateLocked={nameGateLocked}
          scrollIndex={scrollIndex}
          maxUnlockedStop={maxUnlockedStop}
          onBlockedAdvance={onBlockedAdvance}
          onScrollIndexChange={onScrollIndexChange}
          hitMeshesRef={hitMeshesRef}
          exitDoorMeshRef={exitDoorMeshRef}
          muzzleWorldPosRef={muzzleWorldPosRef}
          onTargetChange={onTargetChange}
          onExitDoorTargetChange={onExitDoorTargetChange}
          onFireScreen={onFireScreen}
          onExitLab={onExitLab}
          onPointerLockChange={onPointerLockChange}
          mobileMoveRef={mobileMoveRef}
          mobileFireTriggerRef={mobileFireTriggerRef}
          mobileLookDeltaRef={mobileLookDeltaRef}
        />
      </Canvas>
    </div>
  );
}
