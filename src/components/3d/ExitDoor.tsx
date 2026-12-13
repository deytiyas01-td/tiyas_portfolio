import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CORRIDOR_HEIGHT,
  CORRIDOR_WIDTH,
  DOOR_SPACING,
  EXIT_DOOR_Z,
} from './labConstants';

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
      {/* Final Corridor Floor & Walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, DOOR_SPACING / 2]}>
        <planeGeometry args={[CORRIDOR_WIDTH, DOOR_SPACING]} />
        <meshStandardMaterial color="#071121" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.2, 0.02, DOOR_SPACING / 2]}>
        <planeGeometry args={[0.16, DOOR_SPACING]} />
        <meshBasicMaterial color="#f5b942" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.02, DOOR_SPACING / 2]}>
        <planeGeometry args={[0.16, DOOR_SPACING]} />
        <meshBasicMaterial color="#f5b942" />
      </mesh>
      <mesh position={[-CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.45, CORRIDOR_HEIGHT, DOOR_SPACING]} />
        <meshStandardMaterial color="#0a1628" metalness={0.72} roughness={0.42} />
      </mesh>
      <mesh position={[CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.45, CORRIDOR_HEIGHT, DOOR_SPACING]} />
        <meshStandardMaterial color="#0a1628" metalness={0.72} roughness={0.42} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CORRIDOR_HEIGHT, DOOR_SPACING / 2]}>
        <planeGeometry args={[CORRIDOR_WIDTH, DOOR_SPACING]} />
        <meshStandardMaterial color="#040914" metalness={0.8} roughness={0.35} />
      </mesh>

      {/* End Bulkhead Wall */}
      <mesh position={[0, CORRIDOR_HEIGHT / 2, -0.35]}>
        <boxGeometry args={[CORRIDOR_WIDTH, CORRIDOR_HEIGHT, 0.5]} />
        <meshStandardMaterial color="#0b1526" metalness={0.85} roughness={0.3} />
      </mesh>

      {/* Bright Exit Portal Glow Behind Doors */}
      <mesh position={[0, 2.0, -0.06]}>
        <planeGeometry args={[4.2, 4.0]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={isExiting ? 0.95 : 0.35} />
      </mesh>

      {/* Golden Airlock Frame */}
      <mesh position={[-2.25, 2.1, 0.2]}>
        <boxGeometry args={[0.32, 4.2, 0.32]} />
        <meshStandardMaterial color="#1e293b" emissive={glowColor} emissiveIntensity={0.8} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[2.25, 2.1, 0.2]}>
        <boxGeometry args={[0.32, 4.2, 0.32]} />
        <meshStandardMaterial color="#1e293b" emissive={glowColor} emissiveIntensity={0.8} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, 4.22, 0.2]}>
        <boxGeometry args={[4.82, 0.32, 0.34]} />
        <meshStandardMaterial color="#1e293b" emissive={glowColor} emissiveIntensity={0.9} metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Sliding Blast Panels */}
      <mesh ref={leftPanelRef} position={[-1.1, 2.05, 0.08]}>
        <boxGeometry args={[2.18, 4.05, 0.24]} />
        <meshStandardMaterial color="#101d32" metalness={0.88} roughness={0.28} />
      </mesh>
      <mesh ref={rightPanelRef} position={[1.1, 2.05, 0.08]}>
        <boxGeometry args={[2.18, 4.05, 0.24]} />
        <meshStandardMaterial color="#101d32" metalness={0.88} roughness={0.28} />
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
