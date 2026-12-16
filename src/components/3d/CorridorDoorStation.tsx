import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ScreenDefinition } from '../../types/lab';
import {
  CORRIDOR_HEIGHT,
  CORRIDOR_SCREEN_HEIGHT,
  CORRIDOR_SCREEN_WIDTH,
  CORRIDOR_SCREEN_Y,
  CORRIDOR_WIDTH,
  DOOR_SPACING,
} from './labConstants';
import { PottedTreeAndFlowers, SceneryPicture } from './RoomDecor';

interface CorridorDoorStationProps {
  screen: ScreenDefinition;
  z: number;
  isTargeted: boolean;
  isExplored: boolean;
  isBreaking: boolean;
  isDoorOpen: boolean;
  lowQuality?: boolean;
  registerHitMesh: (id: string, mesh: THREE.Object3D | null) => void;
}

function createCorridorScreenTexture(screen: ScreenDefinition, isExplored: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 540;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 540);
  grad.addColorStop(0, '#040a16');
  grad.addColorStop(0.5, '#091830');
  grad.addColorStop(1, '#040914');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 540);

  // Subtle grid in screen's unique color
  ctx.strokeStyle = `${screen.accent}22`;
  ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 540); ctx.stroke();
  }
  for (let y = 0; y < 540; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  }

  // Distinct outer glowing border
  ctx.strokeStyle = screen.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 988, 504);

  // Corner brackets
  ctx.strokeStyle = screen.secondaryAccent;
  ctx.lineWidth = 12;
  const c = 52;
  ctx.beginPath(); ctx.moveTo(10, 10 + c); ctx.lineTo(10, 10); ctx.lineTo(10 + c, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1014 - c, 10); ctx.lineTo(1014, 10); ctx.lineTo(1014, 10 + c); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 530 - c); ctx.lineTo(10, 530); ctx.lineTo(10 + c, 530); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1014 - c, 530); ctx.lineTo(1014, 530); ctx.lineTo(1014, 530 - c); ctx.stroke();

  // Header strip
  ctx.fillStyle = `${screen.accent}28`;
  ctx.fillRect(38, 36, 948, 62);
  ctx.fillStyle = screen.accent;
  ctx.font = 'bold 30px "Orbitron", monospace';
  ctx.fillText(`DOOR ${screen.number} // ${screen.tagline}`, 60, 77);

  const badge = isExplored ? '✓ EXPLORED' : '● UNDISCOVERED';
  ctx.fillStyle = isExplored ? '#fde047' : '#ffffff';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  const bw = ctx.measureText(badge).width;
  ctx.fillText(badge, 964 - bw, 75);

  // Huge Section Title
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = screen.accent;
  ctx.shadowBlur = 28;
  ctx.font = 'bold 74px "Orbitron", sans-serif';
  const titleW = ctx.measureText(screen.shortTitle).width;
  ctx.fillText(screen.shortTitle, (1024 - titleW) / 2, 226);
  ctx.shadowBlur = 0;

  // Glowing divider
  const lineGrad = ctx.createLinearGradient(160, 255, 864, 255);
  lineGrad.addColorStop(0, 'transparent');
  lineGrad.addColorStop(0.5, screen.accent);
  lineGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(160, 252, 704, 5);

  // Preview lines centered
  ctx.font = '600 28px "JetBrains Mono", monospace';
  screen.previewLines.forEach((line, idx) => {
    ctx.fillStyle = idx === 0 ? '#e0f2fe' : '#cbd5e1';
    const lw = ctx.measureText(line).width;
    ctx.fillText(line, (1024 - lw) / 2, 314 + idx * 46);
  });

  // Footer CTA
  ctx.fillStyle = `${screen.accent}24`;
  ctx.fillRect(38, 444, 948, 56);
  ctx.fillStyle = screen.secondaryAccent;
  ctx.font = 'bold 24px "Orbitron", monospace';
  const cta = isExplored ? 'CLICK TO RE-OPEN · SCROLL TO ENTER DOOR →' : 'AIM & CLICK SCREEN TO FIRE & BREACH';
  const cw = ctx.measureText(cta).width;
  ctx.fillText(cta, (1024 - cw) / 2, 481);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * One individually color-coded corridor chamber:
 * - Bulkhead wall with sliding blast door underneath
 * - Big glowing holographic wall-mounted screen directly ABOVE the door
 * - Color-coded floor strips, wall panels, and ceiling arch so every object stands out clearly
 */
export function CorridorDoorStation({
  screen,
  z,
  isTargeted,
  isExplored,
  isBreaking,
  isDoorOpen,
  lowQuality = false,
  registerHitMesh,
}: CorridorDoorStationProps) {
  const hitMeshRef = useRef<THREE.Mesh>(null);
  const screenGroupRef = useRef<THREE.Group>(null);
  const displayMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const scanLineRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);

  const breakProgressRef = useRef(0);
  const doorOpenProgressRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const shardCount = lowQuality ? 95 : 210;

  const shardData = useMemo(() => {
    return Array.from({ length: shardCount }, () => {
      const gx = (Math.random() - 0.5) * CORRIDOR_SCREEN_WIDTH;
      const gy = (Math.random() - 0.5) * CORRIDOR_SCREEN_HEIGHT;
      const a = Math.atan2(gy, gx);
      const speed = 2.6 + Math.random() * 5.2;
      return {
        x: gx,
        y: gy,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        vz: 2.0 + Math.random() * 5.6,
        rx: (Math.random() - 0.5) * 10,
        ry: (Math.random() - 0.5) * 10,
        rz: (Math.random() - 0.5) * 10,
        scale: 0.09 + Math.random() * 0.17,
      };
    });
  }, [shardCount]);

  const texture = useMemo(() => createCorridorScreenTexture(screen, isExplored), [screen, isExplored]);
  useEffect(() => () => texture.dispose(), [texture]);

  useEffect(() => {
    registerHitMesh(screen.id, hitMeshRef.current);
    return () => registerHitMesh(screen.id, null);
  }, [screen.id, registerHitMesh]);

  useEffect(() => {
    if (!isBreaking) {
      breakProgressRef.current = 0;
      if (screenGroupRef.current) screenGroupRef.current.position.set(0, CORRIDOR_SCREEN_Y, 0.48);
      if (displayMatRef.current) displayMatRef.current.opacity = 0.99;
    }
  }, [isBreaking]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Slide blast doors open when player has passed this stop or explored it
    const targetOpen = isDoorOpen ? 1 : 0;
    doorOpenProgressRef.current = THREE.MathUtils.lerp(
      doorOpenProgressRef.current,
      targetOpen,
      Math.min(1, delta * 3.8)
    );
    const slide = doorOpenProgressRef.current * 1.95;
    if (leftDoorRef.current) leftDoorRef.current.position.x = -1.06 - slide;
    if (rightDoorRef.current) rightDoorRef.current.position.x = 1.06 + slide;

    if (scanLineRef.current && !isBreaking) {
      scanLineRef.current.position.y =
        Math.sin(t * 1.2 + z * 0.1) * (CORRIDOR_SCREEN_HEIGHT * 0.43);
    }

    if (isBreaking) {
      breakProgressRef.current = Math.min(1, breakProgressRef.current + delta * 1.35);
      const p = breakProgressRef.current;

      if (screenGroupRef.current) {
        const shake = Math.max(0, 1 - p * 2.8) * 0.16;
        screenGroupRef.current.position.set(
          (Math.random() - 0.5) * shake,
          CORRIDOR_SCREEN_Y + (Math.random() - 0.5) * shake,
          0.48
        );
      }
      if (displayMatRef.current) {
        displayMatRef.current.opacity = Math.max(0, 1 - p * 1.9);
      }
      if (shardsRef.current) {
        shardsRef.current.visible = true;
        for (let i = 0; i < shardCount; i++) {
          const s = shardData[i];
          const ease = 1 - Math.pow(1 - p, 2);
          dummy.position.set(
            s.x + s.vx * ease * 0.85,
            s.y + s.vy * ease * 0.85 - p * p * 1.3,
            0.08 + s.vz * ease * 0.9
          );
          dummy.rotation.set(s.rx * p, s.ry * p, s.rz * p);
          const sc = s.scale * Math.max(0.01, 1 - p * 0.78);
          dummy.scale.set(sc, sc * 1.35, sc * 0.22);
          dummy.updateMatrix();
          shardsRef.current.setMatrixAt(i, dummy.matrix);
        }
        shardsRef.current.instanceMatrix.needsUpdate = true;
      }
    } else if (shardsRef.current) {
      shardsRef.current.visible = false;
    }
  });

  const frameColor = isTargeted ? screen.accent : isExplored ? '#f5b942' : screen.accent;

  return (
    <group name={`corridor-door-${screen.number}-${screen.id}`} position={[0, 0, z]}>
      {/* Corridor Segment Floor — Real Light Blue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, DOOR_SPACING / 2]} receiveShadow>
        <planeGeometry args={[CORRIDOR_WIDTH, DOOR_SPACING]} />
        <meshStandardMaterial color="#bae6fd" metalness={0.04} roughness={0.64} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, DOOR_SPACING / 2]}>
        <planeGeometry args={[4.2, DOOR_SPACING]} />
        <meshStandardMaterial color="#7dd3fc" metalness={0.06} roughness={0.6} />
      </mesh>
      {/* Distinct Color-Coded Floor Guide Rails */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.2, 0.02, DOOR_SPACING / 2]}>
        <planeGeometry args={[0.16, DOOR_SPACING]} />
        <meshBasicMaterial color={screen.accent} transparent opacity={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.02, DOOR_SPACING / 2]}>
        <planeGeometry args={[0.16, DOOR_SPACING]} />
        <meshBasicMaterial color={screen.accent} transparent opacity={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, DOOR_SPACING / 2]}>
        <planeGeometry args={[0.08, DOOR_SPACING]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
      </mesh>

      {/* Left & Right Corridor Walls — Light Orange */}
      <mesh position={[-CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.45, CORRIDOR_HEIGHT, DOOR_SPACING]} />
        <meshStandardMaterial color="#fcd5ad" metalness={0.04} roughness={0.78} />
      </mesh>
      <mesh position={[CORRIDOR_WIDTH / 2, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.45, CORRIDOR_HEIGHT, DOOR_SPACING]} />
        <meshStandardMaterial color="#fcd5ad" metalness={0.04} roughness={0.78} />
      </mesh>
      {/* Walnut Wood Baseboards */}
      <mesh position={[-CORRIDOR_WIDTH / 2 + 0.25, 0.45, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.08, 0.9, DOOR_SPACING]} />
        <meshStandardMaterial color="#6b4423" metalness={0.08} roughness={0.65} />
      </mesh>
      <mesh position={[CORRIDOR_WIDTH / 2 - 0.25, 0.45, DOOR_SPACING / 2]}>
        <boxGeometry args={[0.08, 0.9, DOOR_SPACING]} />
        <meshStandardMaterial color="#6b4423" metalness={0.08} roughness={0.65} />
      </mesh>
      {/* Contrasting Brushed-Bronze Wall Columns */}
      {[-3, 3].map((zOff) => (
        <group key={zOff}>
          <mesh position={[-CORRIDOR_WIDTH / 2 + 0.3, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2 + zOff]}>
            <boxGeometry args={[0.22, CORRIDOR_HEIGHT, 0.45]} />
            <meshStandardMaterial color="#9a6b3b" metalness={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[CORRIDOR_WIDTH / 2 - 0.3, CORRIDOR_HEIGHT / 2, DOOR_SPACING / 2 + zOff]}>
            <boxGeometry args={[0.22, CORRIDOR_HEIGHT, 0.45]} />
            <meshStandardMaterial color="#9a6b3b" metalness={0.35} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Framed Scenery Pictures on the Light-Orange Side Walls & Front Bulkhead */}
      <SceneryPicture position={[-CORRIDOR_WIDTH / 2 + 0.28, 3.2, DOOR_SPACING / 2]} rotationY={Math.PI / 2} theme="mountains" />
      <SceneryPicture position={[CORRIDOR_WIDTH / 2 - 0.28, 3.2, DOOR_SPACING / 2]} rotationY={-Math.PI / 2} theme="meadow" />
      <SceneryPicture position={[-4.5, 3.2, 0.32]} rotationY={0} theme="ocean" />
      <SceneryPicture position={[4.5, 3.2, 0.32]} rotationY={0} theme="sunset" />

      {/* Small Potted Trees & Colorful Flowers in Left & Right Corners of Every Room */}
      <PottedTreeAndFlowers position={[-4.6, 0, 1.4]} scale={1.0} flowerColor="#f43f5e" />
      <PottedTreeAndFlowers position={[4.6, 0, 1.4]} scale={1.0} flowerColor="#ec4899" />
      <PottedTreeAndFlowers position={[-5.4, 0, 6.2]} scale={0.95} flowerColor="#f97316" />
      <PottedTreeAndFlowers position={[5.4, 0, 6.2]} scale={0.95} flowerColor="#a855f7" />

      {/* Ceiling Panel — Soft Warm White */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CORRIDOR_HEIGHT, DOOR_SPACING / 2]}>
        <planeGeometry args={[CORRIDOR_WIDTH, DOOR_SPACING]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.05} roughness={0.75} />
      </mesh>
      <mesh position={[0, CORRIDOR_HEIGHT - 0.22, DOOR_SPACING / 2]}>
        <boxGeometry args={[CORRIDOR_WIDTH - 0.8, 0.14, 0.3]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Front Bulkhead Wall — Light Orange */}
      <mesh position={[-4.45, CORRIDOR_HEIGHT / 2, 0]}>
        <boxGeometry args={[4.7, CORRIDOR_HEIGHT, 0.55]} />
        <meshStandardMaterial color="#f8c690" metalness={0.05} roughness={0.72} />
      </mesh>
      <mesh position={[4.45, CORRIDOR_HEIGHT / 2, 0]}>
        <boxGeometry args={[4.7, CORRIDOR_HEIGHT, 0.55]} />
        <meshStandardMaterial color="#f8c690" metalness={0.05} roughness={0.72} />
      </mesh>
      {/* Upper Bulkhead Wall supporting the BIG screen right above the door */}
      <mesh position={[0, 5.75, 0]}>
        <boxGeometry args={[4.6, 5.3, 0.55]} />
        <meshStandardMaterial color="#f8c690" metalness={0.05} roughness={0.72} />
      </mesh>

      {/* Distinct Color-Coded Anodized Door Frame */}
      <mesh position={[-2.18, 1.55, 0.26]}>
        <boxGeometry args={[0.26, 3.1, 0.24]} />
        <meshStandardMaterial color={screen.accent} emissive={screen.accent} emissiveIntensity={0.6} metalness={0.3} roughness={0.35} />
      </mesh>
      <mesh position={[2.18, 1.55, 0.26]}>
        <boxGeometry args={[0.26, 3.1, 0.24]} />
        <meshStandardMaterial color={screen.accent} emissive={screen.accent} emissiveIntensity={0.6} metalness={0.3} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.12, 0.26]}>
        <boxGeometry args={[4.62, 0.24, 0.26]} />
        <meshStandardMaterial color={screen.accent} emissive={screen.accent} emissiveIntensity={0.7} metalness={0.3} roughness={0.35} />
      </mesh>

      {/* Sliding Real Walnut-Wood & Brass Lab Doors */}
      <mesh ref={leftDoorRef} position={[-1.06, 1.52, 0.04]}>
        <boxGeometry args={[2.08, 3.04, 0.2]} />
        <meshStandardMaterial color="#6b4423" metalness={0.14} roughness={0.55} />
      </mesh>
      <mesh ref={rightDoorRef} position={[1.06, 1.52, 0.04]}>
        <boxGeometry args={[2.08, 3.04, 0.2]} />
        <meshStandardMaterial color="#6b4423" metalness={0.14} roughness={0.55} />
      </mesh>

      {/* BIG Wall-Mounted Holographic Screen DIRECTLY ABOVE THE DOOR */}
      <group ref={screenGroupRef} position={[0, CORRIDOR_SCREEN_Y, 0.48]}>
        {/* Outer Screen Metallic Frame */}
        <mesh position={[0, CORRIDOR_SCREEN_HEIGHT / 2 + 0.1, -0.04]}>
          <boxGeometry args={[CORRIDOR_SCREEN_WIDTH + 0.36, 0.18, 0.18]} />
          <meshBasicMaterial color={frameColor} />
        </mesh>
        <mesh position={[0, -CORRIDOR_SCREEN_HEIGHT / 2 - 0.1, -0.04]}>
          <boxGeometry args={[CORRIDOR_SCREEN_WIDTH + 0.36, 0.18, 0.18]} />
          <meshBasicMaterial color={frameColor} />
        </mesh>
        <mesh position={[-CORRIDOR_SCREEN_WIDTH / 2 - 0.1, 0, -0.04]}>
          <boxGeometry args={[0.18, CORRIDOR_SCREEN_HEIGHT + 0.04, 0.18]} />
          <meshBasicMaterial color={frameColor} />
        </mesh>
        <mesh position={[CORRIDOR_SCREEN_WIDTH / 2 + 0.1, 0, -0.04]}>
          <boxGeometry args={[0.18, CORRIDOR_SCREEN_HEIGHT + 0.04, 0.18]} />
          <meshBasicMaterial color={frameColor} />
        </mesh>

        {/* Raycastable Screen Display (bright emissive unlit material so it NEVER renders black!) */}
        <mesh
          ref={hitMeshRef}
          name={`screen-hit-${screen.id}`}
          userData={{ screenId: screen.id, isLabScreen: true }}
          position={[0, 0, 0.06]}
        >
          <planeGeometry args={[CORRIDOR_SCREEN_WIDTH, CORRIDOR_SCREEN_HEIGHT]} />
          <meshBasicMaterial
            ref={displayMatRef}
            map={texture}
            transparent
            opacity={0.99}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>

        {/* Animated Scanline */}
        {!isBreaking && (
          <mesh ref={scanLineRef} position={[0, 0, 0.04]}>
            <planeGeometry args={[CORRIDOR_SCREEN_WIDTH - 0.18, 0.055]} />
            <meshBasicMaterial
              color={screen.accent}
              transparent
              opacity={0.48}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Fragmentation Shards */}
        <instancedMesh ref={shardsRef} args={[undefined, undefined, shardCount]} visible={false}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial
            color={screen.accent}
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </instancedMesh>
      </group>

      {/* Dedicated Chamber Accent Light */}
      <pointLight position={[0, 5.2, 4.2]} intensity={isTargeted ? 18 : 11} distance={20} color={screen.accent} />
    </group>
  );
}
