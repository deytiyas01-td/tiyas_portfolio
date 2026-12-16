import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CORRIDOR_HEIGHT,
  CORRIDOR_WIDTH,
  DOOR_SPACING,
  EXIT_DOOR_Z,
} from './labConstants';
import { PottedTreeAndFlowers, SceneryPicture } from './RoomDecor';

interface ExitDoorProps {
  isHighlighted: boolean;
  isExiting: boolean;
  registerDoorMesh: (mesh: THREE.Object3D | null) => void;
}

function createThanksTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#071122');
  grad.addColorStop(0.5, '#122038');
  grad.addColorStop(1, '#071122');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 1000, 232);

  ctx.fillStyle = '#fde047';
  ctx.shadowColor = '#f5b942';
  ctx.shadowBlur = 26;
  ctx.font = 'bold 58px "Orbitron", sans-serif';
  const title = 'THANKS FOR EXPLORING';
  const tw = ctx.measureText(title).width;
  ctx.fillText(title, (1024 - tw) / 2, 122);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 30px "JetBrains Mono", monospace';
  const sub = 'CLICK DOOR TO EXIT TIYAS LAB →';
  const sw = ctx.measureText(sub).width;
  ctx.fillText(sub, (1024 - sw) / 2, 196);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Final Exit Airlock Door at the end of the straight-forward corridor (`z = -162`).
 * Displays the glowing golden banner "Thanks for Exploring" right above the door.
 */
export function ExitDoor({ isHighlighted, isExiting, registerDoorMesh }: ExitDoorProps) {
  const hitMeshRef = useRef<THREE.Mesh>(null);
  const leftPanelRef = useRef<THREE.Mesh>(null);
  const rightPanelRef = useRef<THREE.Mesh>(null);
  const openProgressRef = useRef(0);

  const signTex = useMemo(() => createThanksTexture(), []);
  useEffect(() => () => signTex.dispose(), [signTex]);

  useEffect(() => {
    registerDoorMesh(hitMeshRef.current);
    return () => registerDoorMesh(null);
  }, [registerDoorMesh]);

  useFrame((_, delta) => {
    const targetOpen = isExiting ? 1 : isHighlighted ? 0.22 : 0;
    openProgressRef.current = THREE.MathUtils.lerp(
      openProgressRef.current,
      targetOpen,
      Math.min(1, delta * 3.8)
    );
    const offset = openProgressRef.current * 1.9;
    if (leftPanelRef.current) leftPanelRef.current.position.x = -1.1 - offset;
    if (rightPanelRef.current) rightPanelRef.current.position.x = 1.1 + offset;
  });

  const glowColor = isHighlighted || isExiting ? '#fde047' : '#f5b942';

  return (
    <group name="final-exit-door" position={[0, 0, EXIT_DOOR_Z]}>
      {/* Final Corridor Floor & Walls — Light Blue Floor & Light Orange Walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, DOOR_SPACING / 2]}>
        <planeGeometry args={[CORRIDOR_WIDTH, DOOR_SPACING]} />
        <meshStandardMaterial color="#bae6fd" metalness={0.04} roughness={0.64} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.2, 0.02, DOOR_SPACING / 2]}>
        <planeGeometry args={[0.18, DOOR_SPACING]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.02, DOOR_SPACING / 2]}>
        <planeGeometry args={[0.18, DOOR_SPACING]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      <mesh position={[-CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.45, CORRIDOR_HEIGHT, DOOR_SPACING]} />
        <meshStandardMaterial color="#fcd5ad" metalness={0.04} roughness={0.78} />
      </mesh>
      <mesh position={[CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.45, CORRIDOR_HEIGHT, DOOR_SPACING]} />
        <meshStandardMaterial color="#fcd5ad" metalness={0.04} roughness={0.78} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CORRIDOR_HEIGHT, DOOR_SPACING / 2]}>
        <planeGeometry args={[CORRIDOR_WIDTH, DOOR_SPACING]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.05} roughness={0.75} />
      </mesh>

      {/* End Bulkhead Wall — Light Orange */}
      <mesh position={[0, CORRIDOR_HEIGHT / 2, -0.35]}>
        <boxGeometry args={[CORRIDOR_WIDTH, CORRIDOR_HEIGHT, 0.5]} />
        <meshStandardMaterial color="#f8c690" metalness={0.05} roughness={0.72} />
      </mesh>

      {/* Scenery Paintings & Trees/Flowers flanking the Exit Door */}
      <SceneryPicture position={[-4.5, 3.2, -0.04]} rotationY={0} theme="sunset" />
      <SceneryPicture position={[4.5, 3.2, -0.04]} rotationY={0} theme="ocean" />
      <PottedTreeAndFlowers position={[-4.6, 0, 1.6]} scale={1.1} flowerColor="#f43f5e" />
      <PottedTreeAndFlowers position={[4.6, 0, 1.6]} scale={1.1} flowerColor="#facc15" />

      {/* Bright Exit Portal Glow Behind Doors */}
      <mesh position={[0, 2.0, -0.06]}>
        <planeGeometry args={[4.2, 4.0]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={isExiting ? 0.95 : 0.35} />
      </mesh>

      {/* Golden Airlock Frame */}
      <mesh position={[-2.25, 2.1, 0.2]}>
        <boxGeometry args={[0.32, 4.2, 0.32]} />
        <meshStandardMaterial color="#fbbf24" emissive={glowColor} emissiveIntensity={0.85} metalness={0.4} roughness={0.25} />
      </mesh>
      <mesh position={[2.25, 2.1, 0.2]}>
        <boxGeometry args={[0.32, 4.2, 0.32]} />
        <meshStandardMaterial color="#fbbf24" emissive={glowColor} emissiveIntensity={0.85} metalness={0.4} roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.22, 0.2]}>
        <boxGeometry args={[4.82, 0.32, 0.34]} />
        <meshStandardMaterial color="#fbbf24" emissive={glowColor} emissiveIntensity={0.95} metalness={0.4} roughness={0.25} />
      </mesh>

      {/* Sliding Gunmetal Blast Panels */}
      <mesh ref={leftPanelRef} position={[-1.1, 2.05, 0.08]}>
        <boxGeometry args={[2.18, 4.05, 0.24]} />
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.42} />
      </mesh>
      <mesh ref={rightPanelRef} position={[1.1, 2.05, 0.08]}>
        <boxGeometry args={[2.18, 4.05, 0.24]} />
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.42} />
      </mesh>

      {/* Giant "Thanks for Exploring" Sign RIGHT ABOVE the Final Exit Door */}
      <mesh position={[0, 6.0, 0.3]}>
        <planeGeometry args={[7.4, 1.85]} />
        <meshBasicMaterial map={signTex} transparent opacity={0.98} />
      </mesh>

      {/* Raycastable Hit Plane */}
      <mesh
        ref={hitMeshRef}
        name="exit-door-hit"
        userData={{ isExitDoor: true }}
        position={[0, 2.6, 0.38]}
      >
        <planeGeometry args={[5.2, 5.2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <pointLight position={[0, 4.8, 4.5]} intensity={18} distance={22} color="#f5b942" />
    </group>
  );
}
