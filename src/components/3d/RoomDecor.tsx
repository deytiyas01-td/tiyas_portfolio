import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

type SceneryTheme = 'mountains' | 'meadow' | 'ocean' | 'sunset';

function createSceneryTexture(theme: SceneryTheme): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  if (theme === 'mountains') {
    const sky = ctx.createLinearGradient(0, 0, 0, 210);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 340);

    // Sun
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(410, 72, 28, 0, Math.PI * 2); ctx.fill();

    // Distant mountains
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.moveTo(0, 220); ctx.lineTo(130, 105); ctx.lineTo(270, 220); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.moveTo(170, 220); ctx.lineTo(320, 88); ctx.lineTo(480, 220); ctx.closePath(); ctx.fill();

    // Snow peaks
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(130, 105); ctx.lineTo(106, 132); ctx.lineTo(154, 132); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(320, 88); ctx.lineTo(292, 120); ctx.lineTo(348, 120); ctx.closePath(); ctx.fill();

    // Lake & green foreground
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 220, 512, 60);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, 275, 512, 65);
  } else if (theme === 'meadow') {
    const sky = ctx.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, '#60a5fa');
    sky.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 340);

    // Fluffy clouds
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(120, 68, 22, 0, Math.PI * 2); ctx.arc(146, 64, 28, 0, Math.PI * 2); ctx.arc(174, 70, 20, 0, Math.PI * 2); ctx.fill();

    // Rolling green hills
    ctx.fillStyle = '#4ade80';
    ctx.beginPath(); ctx.ellipse(150, 260, 240, 85, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath(); ctx.ellipse(380, 275, 240, 90, 0, 0, Math.PI * 2); ctx.fill();

    // Pine trees & wildflowers
    [70, 115, 420, 460].forEach((tx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 4, 205, 8, 24);
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.moveTo(tx, 155); ctx.lineTo(tx - 22, 208); ctx.lineTo(tx + 22, 208); ctx.closePath(); ctx.fill();
    });
    ['#ef4444', '#facc15', '#ec4899', '#f97316'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(160 + i * 52, 288 + (i % 2) * 14, 7, 0, Math.PI * 2); ctx.fill();
    });
  } else if (theme === 'ocean') {
    const sky = ctx.createLinearGradient(0, 0, 0, 190);
    sky.addColorStop(0, '#0ea5e9');
    sky.addColorStop(1, '#bae6fd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 340);

    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(110, 82, 26, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 185, 512, 85);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 225, 512, 28);

    // Golden sandy beach
    ctx.fillStyle = '#fcd34d';
    ctx.fillRect(0, 253, 512, 87);
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#f97316');
    sky.addColorStop(0.55, '#fb923c');
    sky.addColorStop(1, '#fde047');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 340);

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(256, 178, 42, 0, Math.PI * 2); ctx.fill();

    // Silhouette hills
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(140, 170); ctx.lineTo(280, 240); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#431407';
    ctx.beginPath(); ctx.moveTo(210, 245); ctx.lineTo(380, 165); ctx.lineTo(512, 245); ctx.closePath(); ctx.fill();
    ctx.fillRect(0, 240, 512, 100);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Small indoor tree with terracotta pot, brown trunk, leafy green crown & colorful flowers.
 */
export function PottedTreeAndFlowers({
  position,
  scale = 1,
  flowerColor = '#f43f5e',
}: {
  position: [number, number, number];
  scale?: number;
  flowerColor?: string;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Terracotta Ceramic Pot */}
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.36, 0.25, 0.56, 16]} />
        <meshStandardMaterial color="#c26d43" roughness={0.7} metalness={0.05} />
      </mesh>
      {/* Pot Rim */}
      <mesh position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.4, 0.38, 0.08, 16]} />
        <meshStandardMaterial color="#a8552d" roughness={0.68} />
      </mesh>
      {/* Rich Soil */}
      <mesh position={[0, 0.57, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 16]} />
        <meshStandardMaterial color="#3f2b1d" roughness={0.95} />
      </mesh>

      {/* Natural Brown Tree Trunk */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 1.0, 10]} />
        <meshStandardMaterial color="#6b4423" roughness={0.85} />
      </mesh>

      {/* Lush Leafy Green Tree Canopy */}
      <mesh position={[0, 1.72, 0]}>
        <dodecahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#22c55e" roughness={0.75} />
      </mesh>
      <mesh position={[-0.28, 1.48, 0.18]}>
        <dodecahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial color="#16a34a" roughness={0.75} />
      </mesh>
      <mesh position={[0.28, 1.5, -0.15]}>
        <dodecahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial color="#15803d" roughness={0.75} />
      </mesh>

      {/* Colorful Blooming Flowers around Base & Canopy */}
      {[
        [-0.22, 0.68, 0.2],
        [0.24, 0.7, 0.14],
        [0.02, 0.72, -0.22],
        [-0.28, 1.68, 0.38],
        [0.3, 1.72, 0.32],
      ].map(([fx, fy, fz], idx) => (
        <group key={idx} position={[fx, fy, fz]}>
          <mesh>
            <sphereGeometry args={[0.085, 10, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? flowerColor : '#facc15'}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[0, 0.04, 0.05]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Framed Scenery Painting mounted on the light-orange wall.
 */
export function SceneryPicture({
  position,
  rotationY,
  theme,
}: {
  position: [number, number, number];
  rotationY: number;
  theme: SceneryTheme;
}) {
  const texture = useMemo(() => createSceneryTexture(theme), [theme]);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Walnut Brown Wooden Frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.55, 1.75, 0.08]} />
        <meshStandardMaterial color="#6b4423" roughness={0.55} metalness={0.12} />
      </mesh>
      {/* Cream Mat Border */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[2.32, 1.52]} />
        <meshBasicMaterial color="#fef9ef" />
      </mesh>
      {/* Scenery Artwork */}
      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[2.12, 1.34]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
