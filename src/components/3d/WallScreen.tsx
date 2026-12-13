import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ScreenDefinition } from '../../types/lab';
import { getScreenTransform, SCREEN_HEIGHT, SCREEN_WIDTH } from './labConstants';

interface WallScreenProps {
  screen: ScreenDefinition;
  isTargeted: boolean;
  isExplored: boolean;
  isBreaking: boolean;
  lowQuality?: boolean;
  registerHitMesh: (id: string, mesh: THREE.Object3D | null) => void;
}

/**
 * Generates a crisp holographic CanvasTexture for a stationary wall-mounted screen.
 */
function createScreenTexture(screen: ScreenDefinition, isExplored: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark holographic glass background
  const grad = ctx.createLinearGradient(0, 0, 768, 512);
  grad.addColorStop(0, '#040b18');
  grad.addColorStop(0.5, '#07152a');
  grad.addColorStop(1, '#040a16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 512);

  // Faint technical grid
  ctx.strokeStyle = `${screen.accent}1a`;
  ctx.lineWidth = 1;
  for (let x = 0; x < 768; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y < 512; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }

  // Outer accent glow frame
  ctx.strokeStyle = screen.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 732, 476);

  // Corner brackets
  ctx.strokeStyle = screen.secondaryAccent;
  ctx.lineWidth = 10;
  const c = 44;
  // TL
  ctx.beginPath(); ctx.moveTo(10, 10 + c); ctx.lineTo(10, 10); ctx.lineTo(10 + c, 10); ctx.stroke();
  // TR
  ctx.beginPath(); ctx.moveTo(758 - c, 10); ctx.lineTo(758, 10); ctx.lineTo(758, 10 + c); ctx.stroke();
  // BL
  ctx.beginPath(); ctx.moveTo(10, 502 - c); ctx.lineTo(10, 502); ctx.lineTo(10 + c, 502); ctx.stroke();
  // BR
  ctx.beginPath(); ctx.moveTo(758 - c, 502); ctx.lineTo(758, 502); ctx.lineTo(758, 502 - c); ctx.stroke();

  // Top header bar
  ctx.fillStyle = `${screen.accent}22`;
  ctx.fillRect(36, 36, 696, 56);
  ctx.fillStyle = screen.accent;
  ctx.font = 'bold 26px "Orbitron", monospace';
  ctx.fillText(`SCREEN ${screen.number}`, 56, 73);

  // Status badge top-right
  const statusText = isExplored ? '✓ EXPLORED' : '● UNDISCOVERED';
  ctx.fillStyle = isExplored ? '#f5b942' : screen.secondaryAccent;
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  const tw = ctx.measureText(statusText).width;
  ctx.fillText(statusText, 712 - tw, 71);

  // Tagline
  ctx.fillStyle = `${screen.secondaryAccent}cc`;
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(screen.tagline, 56, 154);

  // Main Section Title
  ctx.fillStyle = '#f8fafc';
  ctx.shadowColor = screen.accent;
  ctx.shadowBlur = 22;
  ctx.font = 'bold 54px "Orbitron", sans-serif';
  ctx.fillText(screen.shortTitle, 56, 224);
  ctx.shadowBlur = 0;

  // Accent divider
  const lineGrad = ctx.createLinearGradient(56, 248, 660, 248);
  lineGrad.addColorStop(0, screen.accent);
  lineGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(56, 246, 600, 4);

  // Preview lines
  ctx.font = '500 26px "JetBrains Mono", monospace';
  screen.previewLines.forEach((line, idx) => {
    ctx.fillStyle = idx === 0 ? '#e0f2fe' : '#94a3b8';
    ctx.fillText(`> ${line}`, 56, 304 + idx * 44);
  });

  // Footer CTA
  ctx.fillStyle = `${screen.accent}1f`;
  ctx.fillRect(36, 424, 696, 48);
  ctx.fillStyle = screen.accent;
  ctx.font = 'bold 20px "Orbitron", monospace';
  const cta = isExplored ? 'CLICK TO RE-OPEN MODULE' : 'AIM & CLICK TO BREACH';
  const ctaW = ctx.measureText(cta).width;
  ctx.fillText(cta, (768 - ctaW) / 2, 455);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Structure B: ONE OF EXACTLY EIGHT STATIONARY WALL-MOUNTED HOLOGRAPHIC SCREENS.
 * Attached permanently to the surrounding circular wall — NEVER to the central pillar.
 */
export function WallScreen({
  screen,
  isTargeted,
  isExplored,
  isBreaking,
  lowQuality = false,
  registerHitMesh,
}: WallScreenProps) {
  const { position, rotationY } = useMemo(
    () => getScreenTransform(screen.angleDeg),
    [screen.angleDeg]
  );

  const hitMeshRef = useRef<THREE.Mesh>(null);
  const screenGroupRef = useRef<THREE.Group>(null);
  const displayMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const borderMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const scanLineRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const breakProgressRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const shardCount = lowQuality ? 95 : 220;

  // Precompute shard initial grid positions & explosive velocities
  const shardData = useMemo(() => {
    const data: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      vz: number;
      rx: number;
      ry: number;
      rz: number;
      scale: number;
    }> = [];
    for (let i = 0; i < shardCount; i++) {
      const gx = (Math.random() - 0.5) * SCREEN_WIDTH;
      const gy = (Math.random() - 0.5) * SCREEN_HEIGHT;
      const radialAngle = Math.atan2(gy, gx);
      const speed = 2.4 + Math.random() * 4.8;
      data.push({
        x: gx,
        y: gy,
        vx: Math.cos(radialAngle) * speed * (screen.destructionStyle === 'grid' ? 0.55 : 1) + (Math.random() - 0.5) * 1.4,
        vy: Math.sin(radialAngle) * speed + (Math.random() - 0.35) * 1.8,
        vz: 1.8 + Math.random() * 5.2, // Scatters inward toward the player!
        rx: (Math.random() - 0.5) * 10,
        ry: (Math.random() - 0.5) * 10,
        rz: (Math.random() - 0.5) * 10,
        scale: 0.08 + Math.random() * 0.16,
      });
    }
    return data;
  }, [shardCount, screen.destructionStyle]);

  const texture = useMemo(() => createScreenTexture(screen, isExplored), [screen, isExplored]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useEffect(() => {
    registerHitMesh(screen.id, hitMeshRef.current);
    return () => registerHitMesh(screen.id, null);
  }, [screen.id, registerHitMesh]);

  // Reset break progress when entering/leaving breaking state
  useEffect(() => {
    if (!isBreaking) {
      breakProgressRef.current = 0;
      if (screenGroupRef.current) {
        screenGroupRef.current.position.set(0, 0, 0);
      }
      if (displayMatRef.current) {
        displayMatRef.current.opacity = 0.96;
      }
    }
  }, [isBreaking]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Animated scanning bar across healthy screen
    if (scanLineRef.current && !isBreaking) {
      scanLineRef.current.position.y =
        Math.sin(t * 1.15 + screen.angleDeg * 0.05) * (SCREEN_HEIGHT * 0.42);
    }

    // Highlight border when targeted
    if (borderMatRef.current) {
      if (isTargeted) {
        borderMatRef.current.opacity = 0.95 + Math.sin(t * 12) * 0.05;
      } else if (isExplored) {
        borderMatRef.current.opacity = 0.65 + Math.sin(t * 2) * 0.15;
      } else {
        borderMatRef.current.opacity = 0.35 + Math.sin(t * 1.6 + screen.angleDeg) * 0.12;
      }
    }

    // Individual screen shake + digital fragmentation ONLY on THIS screen when breaking
    if (isBreaking) {
      breakProgressRef.current = Math.min(1, breakProgressRef.current + delta * 1.35);
      const p = breakProgressRef.current;

      // Shake ONLY this selected screen during first 0.25s
      if (screenGroupRef.current) {
        const shakeAmt = Math.max(0, 1 - p * 2.8) * 0.16;
        screenGroupRef.current.position.set(
          (Math.random() - 0.5) * shakeAmt,
          (Math.random() - 0.5) * shakeAmt,
          0
        );
      }

      // Fade out main display pane
      if (displayMatRef.current) {
        displayMatRef.current.opacity = Math.max(0, 1 - p * 1.9);
      }

      // Scatter hundreds of glowing digital shards
      if (shardsRef.current) {
        shardsRef.current.visible = true;
        for (let i = 0; i < shardCount; i++) {
          const s = shardData[i];
          const ease = 1 - Math.pow(1 - p, 2);
          dummy.position.set(
            s.x + s.vx * ease * 0.85,
            s.y + s.vy * ease * 0.85 - p * p * 1.2,
            0.08 + s.vz * ease * 0.9
          );
          dummy.rotation.set(s.rx * p, s.ry * p, s.rz * p);
          const scale = s.scale * Math.max(0.01, 1 - p * 0.78);
          dummy.scale.set(scale, scale * 1.35, scale * 0.22);
          dummy.updateMatrix();
          shardsRef.current.setMatrixAt(i, dummy.matrix);
        }
        shardsRef.current.instanceMatrix.needsUpdate = true;
      }
    } else if (shardsRef.current) {
      shardsRef.current.visible = false;
    }
  });

  const frameColor = isTargeted ? screen.accent : isExplored ? '#f5b942' : '#1e293b';

  return (
    <group
      name={`stationary-wall-screen-${screen.number}-${screen.id}`}
      position={position}
      rotation={[0, rotationY, 0]}
    >
      {/* Wall-Mounted Metallic Bracket Anchoring Screen to the Circular Wall */}
      <mesh position={[0, 0, -0.58]}>
        <boxGeometry args={[SCREEN_WIDTH + 0.55, SCREEN_HEIGHT + 0.45, 0.22]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[-1.4, -SCREEN_HEIGHT / 2 - 0.68, -0.42]}>
        <boxGeometry args={[0.26, 1.35, 0.52]} />
        <meshStandardMaterial color="#1e293b" metalness={0.88} roughness={0.28} />
      </mesh>
      <mesh position={[1.4, -SCREEN_HEIGHT / 2 - 0.68, -0.42]}>
        <boxGeometry args={[0.26, 1.35, 0.52]} />
        <meshStandardMaterial color="#1e293b" metalness={0.88} roughness={0.28} />
      </mesh>

      {/* Movable local container so ONLY this screen shakes on impact */}
      <group ref={screenGroupRef}>
        {/* Metallic Outer Frame Bars */}
        <mesh position={[0, SCREEN_HEIGHT / 2 + 0.12, -0.02]}>
          <boxGeometry args={[SCREEN_WIDTH + 0.42, 0.22, 0.22]} />
          <meshStandardMaterial color={frameColor} emissive={isTargeted ? screen.accent : '#000000'} emissiveIntensity={isTargeted ? 0.6 : 0} metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, -SCREEN_HEIGHT / 2 - 0.12, -0.02]}>
          <boxGeometry args={[SCREEN_WIDTH + 0.42, 0.22, 0.22]} />
          <meshStandardMaterial color={frameColor} emissive={isTargeted ? screen.accent : '#000000'} emissiveIntensity={isTargeted ? 0.6 : 0} metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[-SCREEN_WIDTH / 2 - 0.12, 0, -0.02]}>
          <boxGeometry args={[0.22, SCREEN_HEIGHT + 0.04, 0.22]} />
          <meshStandardMaterial color={frameColor} emissive={isTargeted ? screen.accent : '#000000'} emissiveIntensity={isTargeted ? 0.6 : 0} metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[SCREEN_WIDTH / 2 + 0.12, 0, -0.02]}>
          <boxGeometry args={[0.22, SCREEN_HEIGHT + 0.04, 0.22]} />
          <meshStandardMaterial color={frameColor} emissive={isTargeted ? screen.accent : '#000000'} emissiveIntensity={isTargeted ? 0.6 : 0} metalness={0.9} roughness={0.22} />
        </mesh>

        {/* Outer Glow Halo when Targeted or Explored */}
        <mesh position={[0, 0, -0.04]}>
          <planeGeometry args={[SCREEN_WIDTH + 0.56, SCREEN_HEIGHT + 0.56]} />
          <meshBasicMaterial
            ref={borderMatRef}
            color={isTargeted ? screen.accent : isExplored ? '#f5b942' : screen.accent}
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Raycastable Holographic Screen Display Plane */}
        <mesh
          ref={hitMeshRef}
          name={`screen-hit-${screen.id}`}
          userData={{ screenId: screen.id, isLabScreen: true }}
          position={[0, 0, 0.05]}
        >
          <planeGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT]} />
          <meshBasicMaterial
            ref={displayMatRef}
            map={texture}
            transparent
            opacity={0.96}
          />
        </mesh>

        {/* Animated Holographic Scanline */}
        {!isBreaking && (
          <mesh ref={scanLineRef} position={[0, 0, 0.065]}>
            <planeGeometry args={[SCREEN_WIDTH - 0.16, 0.055]} />
            <meshBasicMaterial
              color={screen.accent}
              transparent
              opacity={0.45}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Local screen glow light */}
        <pointLight
          position={[0, 0, 0.9]}
          intensity={isTargeted ? 4.2 : 1.6}
          distance={6}
          color={isTargeted ? screen.accent : screen.secondaryAccent}
        />

        {/* Digital Fragmentation Shards (InstancedMesh for smooth 60fps) */}
        <instancedMesh
          ref={shardsRef}
          args={[undefined, undefined, shardCount]}
          visible={false}
        >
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
    </group>
  );
}
