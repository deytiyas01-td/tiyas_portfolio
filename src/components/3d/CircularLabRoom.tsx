import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LAB_SCREENS } from '../../data/portfolioData';
import { LAB_HEIGHT, LAB_RADIUS, PILLAR_BASE_RADIUS } from './labConstants';
import { PottedTreeAndFlowers, SceneryPicture } from './RoomDecor';

/**
 * Enclosed circular science-fiction laboratory room:
 * - Continuous circular wall with recessed technical paneling
 * - Metallic circular floor with concentric illuminated rings, cyan pathways & golden accent lines
 * - Structural columns, pipes, and glowing lines positioned BETWEEN the 8 screens
 * - Illuminated circular ceiling dome
 */
export function CircularLabRoom() {
  const pulseRingRef = useRef<THREE.Mesh>(null);

  // Structural columns & conduits placed cleanly around the hub, leaving -Z (0° / 360°) wide open!
  const pillarAngles = useMemo(
    () => [202.5, 245, 285, 323.5, 36.5, 75, 115, 157.5].map((deg) => (deg * Math.PI) / 180),
    []
  );

  // Radial floor pathways pointing toward each of the 8 stationary screens
  const pathwayAngles = useMemo(
    () => LAB_SCREENS.map((s) => (s.angleDeg * Math.PI) / 180),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (pulseRingRef.current) {
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + Math.sin(t * 1.4) * 0.1;
    }
  });

  return (
    <group name="circular-lab-room">
      {/* Main Circular Floor — Real Light Blue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[LAB_RADIUS + 0.5, 64]} />
        <meshStandardMaterial color="#bae6fd" metalness={0.05} roughness={0.65} />
      </mesh>

      {/* Concentric Illuminated Floor Rings */}
      {[4.5, 7.5, 10.5, 13.5, 15.2].map((radius, idx) => (
        <mesh
          key={radius}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.015 + idx * 0.002, 0]}
          ref={idx === 2 ? pulseRingRef : undefined}
        >
          <ringGeometry args={[radius - 0.06, radius + 0.06, 96]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? '#00f0ff' : '#f5b942'}
            transparent
            opacity={idx === 4 ? 0.65 : idx === 2 ? 0.35 : 0.42}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Subtle metallic inner ring deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <ringGeometry args={[PILLAR_BASE_RADIUS + 0.15, 7.45, 64]} />
        <meshStandardMaterial color="#0b1729" metalness={0.88} roughness={0.28} />
      </mesh>

      {/* Radial Cyan Pathways pointing from Central Pillar to each of the 8 Screens */}
      {pathwayAngles.map((rad, idx) => {
        const len = LAB_RADIUS - PILLAR_BASE_RADIUS - 0.8;
        const midR = PILLAR_BASE_RADIUS + 0.3 + len / 2;
        const x = Math.sin(rad) * midR;
        const z = -Math.cos(rad) * midR;
        const screen = LAB_SCREENS[idx];
        return (
          <group key={screen.id} position={[x, 0.018, z]} rotation={[0, -rad, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.14, len]} />
              <meshBasicMaterial color={screen.accent} transparent opacity={0.42} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.22, -0.002, 0]}>
              <planeGeometry args={[0.025, len]} />
              <meshBasicMaterial color="#f5b942" transparent opacity={0.32} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.22, -0.002, 0]}>
              <planeGeometry args={[0.025, len]} />
              <meshBasicMaterial color="#f5b942" transparent opacity={0.32} />
            </mesh>
          </group>
        );
      })}

      {/* Continuous Enclosed Circular Wall — Light Orange */}
      <mesh position={[0, LAB_HEIGHT / 2, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[LAB_RADIUS, LAB_RADIUS, LAB_HEIGHT, 64, 1, true, Math.PI + 0.55, Math.PI * 2 - 1.1]} />
        <meshStandardMaterial
          color="#fcd5ad"
          metalness={0.04}
          roughness={0.78}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Lower Wall Walnut Wood Wainscoting Trim */}
      <mesh position={[0, 0.45, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[LAB_RADIUS - 0.14, LAB_RADIUS - 0.08, 0.9, 64, 1, true, Math.PI + 0.55, Math.PI * 2 - 1.1]} />
        <meshStandardMaterial
          color="#6b4423"
          metalness={0.1}
          roughness={0.65}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.92, 0]}>
        <ringGeometry args={[LAB_RADIUS - 0.25, LAB_RADIUS - 0.1, 64]} />
        <meshBasicMaterial color="#d97706" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Upper Wall Cornice & Warm Gold Accent Line */}
      <mesh position={[0, LAB_HEIGHT - 0.65, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[LAB_RADIUS - 0.12, LAB_RADIUS - 0.22, 1.3, 64, 1, true, Math.PI + 0.55, Math.PI * 2 - 1.1]} />
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.18}
          roughness={0.55}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, LAB_HEIGHT - 1.35, 0]}>
        <ringGeometry args={[LAB_RADIUS - 0.26, LAB_RADIUS - 0.14, 64]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Horizontal Architectural Band Behind Walls — Light Orange */}
      <mesh position={[0, 3.05, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[LAB_RADIUS - 0.06, LAB_RADIUS - 0.06, 3.8, 64, 1, true, Math.PI + 0.55, Math.PI * 2 - 1.1]} />
        <meshStandardMaterial
          color="#fbd0a4"
          metalness={0.04}
          roughness={0.75}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Small Trees, Flowers & Scenery Pictures in the Entry Hub */}
      <PottedTreeAndFlowers position={[-5.2, 0, 4.2]} scale={1.15} flowerColor="#f43f5e" />
      <PottedTreeAndFlowers position={[5.2, 0, 4.2]} scale={1.15} flowerColor="#ec4899" />
      <PottedTreeAndFlowers position={[-6.4, 0, -2.5]} scale={1.05} flowerColor="#f97316" />
      <PottedTreeAndFlowers position={[6.4, 0, -2.5]} scale={1.05} flowerColor="#a855f7" />
      <SceneryPicture position={[-13.5, 3.4, 4.5]} rotationY={Math.PI * 0.38} theme="mountains" />
      <SceneryPicture position={[13.5, 3.4, 4.5]} rotationY={-Math.PI * 0.38} theme="meadow" />

      {/* Mechanical Columns, Pipes & Glowing Lines BETWEEN the 8 Screens */}
      {pillarAngles.map((rad, i) => {
        const colR = LAB_RADIUS - 0.35;
        const x = Math.sin(rad) * colR;
        const z = -Math.cos(rad) * colR;
        const rotY = Math.atan2(-x, -z);
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, rotY, 0]}>
            {/* Main vertical structural column */}
            <mesh position={[0, LAB_HEIGHT / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.92, LAB_HEIGHT, 0.72]} />
              <meshStandardMaterial color="#132036" metalness={0.88} roughness={0.26} />
            </mesh>
            {/* Glowing cyan vertical strip */}
            <mesh position={[0, LAB_HEIGHT / 2, 0.37]}>
              <boxGeometry args={[0.07, LAB_HEIGHT - 2.2, 0.03]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#00f0ff' : '#f5b942'} />
            </mesh>
            {/* Flanking metallic pipes */}
            <mesh position={[-0.64, LAB_HEIGHT / 2, 0.08]}>
              <cylinderGeometry args={[0.1, 0.1, LAB_HEIGHT - 1.1, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={[0.64, LAB_HEIGHT / 2, 0.08]}>
              <cylinderGeometry args={[0.1, 0.1, LAB_HEIGHT - 1.1, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.92} roughness={0.22} />
            </mesh>
            {/* Ceiling rib arching inward toward the central pillar */}
            <mesh
              position={[0, LAB_HEIGHT - 0.45, 5.2]}
              rotation={[0.05, 0, 0]}
            >
              <boxGeometry args={[0.42, 0.35, 10.6]} />
              <meshStandardMaterial color="#101d32" metalness={0.86} roughness={0.3} />
            </mesh>
            <mesh
              position={[0, LAB_HEIGHT - 0.65, 5.2]}
              rotation={[0.05, 0, 0]}
            >
              <boxGeometry args={[0.06, 0.04, 9.4]} />
              <meshBasicMaterial color="#00f0ff" transparent opacity={0.55} />
            </mesh>
          </group>
        );
      })}

      {/* Circular Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, LAB_HEIGHT, 0]}>
        <circleGeometry args={[LAB_RADIUS + 0.5, 64]} />
        <meshStandardMaterial color="#040914" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* Overhead Illuminated Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, LAB_HEIGHT - 0.06, 0]}>
        <ringGeometry args={[8.5, 8.85, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, LAB_HEIGHT - 0.06, 0]}>
        <ringGeometry args={[12.8, 13.0, 64]} />
        <meshBasicMaterial color="#f5b942" transparent opacity={0.38} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
