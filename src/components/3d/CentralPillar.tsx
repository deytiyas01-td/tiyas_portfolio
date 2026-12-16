import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  LAB_HEIGHT,
  PILLAR_BASE_RADIUS,
  PILLAR_CORE_RADIUS,
  PILLAR_GLASS_RADIUS,
} from './labConstants';

interface CentralPillarProps {
  paused: boolean;
  speed: number; // multiplier, e.g. 0.2 .. 3.0
  lowQuality?: boolean;
  entryDoorOpen?: boolean; // Opens right below the rotating pillar after visitor enters mandatory name!
}

/**
 * Structure A: ONE CENTRAL INDEPENDENT ROTATING ENERGY PILLAR.
 * Located at the exact geometric center (0, 0, 0) with a glowing futuristic
 * ENTRY DOOR built right below it so the gun man walks straight into the corridor
 * after submitting their name.
 */
export function CentralPillar({
  paused,
  speed,
  lowQuality = false,
  entryDoorOpen = false,
}: CentralPillarProps) {
  const outerRotateRef = useRef<THREE.Group>(null);
  const innerRotateRef = useRef<THREE.Group>(null);
  const ringTopRef = useRef<THREE.Mesh>(null);
  const ringMidRef = useRef<THREE.Mesh>(null);
  const ringBotRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const streamsRef = useRef<THREE.Group>(null);
  const floorPulseRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const entryLeftDoorRef = useRef<THREE.Mesh>(null);
  const entryRightDoorRef = useRef<THREE.Mesh>(null);
  const entryOpenRef = useRef(0);

  const particleCount = lowQuality ? 90 : 220;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);
    const cyan = new THREE.Color('#00f0ff');
    const gold = new THREE.Color('#f5b942');

    for (let i = 0; i < particleCount; i++) {
      const r = PILLAR_CORE_RADIUS * 0.55 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const y = 0.8 + Math.random() * (LAB_HEIGHT - 1.6);
      pos[i * 3] = Math.cos(theta) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(theta) * r;

      const mixColor = Math.random() > 0.3 ? cyan : gold;
      col[i * 3] = mixColor.r;
      col[i * 3 + 1] = mixColor.g;
      col[i * 3 + 2] = mixColor.b;
    }
    return { positions: pos, colors: col };
  }, [particleCount]);

  // Vertical energy streams around the core
  const streamAngles = useMemo(
    () => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2),
    []
  );

  // Subtle electrical arc struts
  const arcAngles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = paused ? 0 : delta * speed;

    if (outerRotateRef.current) {
      outerRotateRef.current.rotation.y += dt * 0.42;
    }
    if (innerRotateRef.current) {
      innerRotateRef.current.rotation.y -= dt * 0.95;
    }
    if (ringTopRef.current) {
      ringTopRef.current.rotation.y += dt * 0.7;
      ringTopRef.current.rotation.z = Math.sin(t * 0.6) * 0.08;
    }
    if (ringMidRef.current) {
      ringMidRef.current.rotation.y -= dt * 1.1;
      ringMidRef.current.rotation.x = Math.cos(t * 0.5) * 0.1;
    }
    if (ringBotRef.current) {
      ringBotRef.current.rotation.y += dt * 0.55;
    }
    if (streamsRef.current) {
      streamsRef.current.rotation.y += dt * 0.65;
    }
    if (particlesRef.current && !paused) {
      particlesRef.current.rotation.y += dt * 0.5;
      const arr = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] += dt * (0.45 + (i % 5) * 0.08);
        if (arr[i * 3 + 1] > LAB_HEIGHT - 0.6) {
          arr[i * 3 + 1] = 0.85;
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
    if (coreRef.current) {
      const mat = coreRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.65 + Math.sin(t * 2.8) * 0.32;
    }
    if (floorPulseRef.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.05;
      floorPulseRef.current.scale.set(s, s, 1);
      const mat = floorPulseRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.28 + Math.sin(t * 2.2) * 0.12;
    }

    // Slide the Entry Door right below the rotating pillar open once name is entered
    entryOpenRef.current = THREE.MathUtils.lerp(
      entryOpenRef.current,
      entryDoorOpen ? 1 : 0,
      Math.min(1, delta * 3.5)
    );
    const doorOffset = entryOpenRef.current * 1.45;
    if (entryLeftDoorRef.current) entryLeftDoorRef.current.position.x = -0.82 - doorOffset;
    if (entryRightDoorRef.current) entryRightDoorRef.current.position.x = 0.82 + doorOffset;
  });

  return (
    <group name="central-rotating-pillar" position={[0, 0, 0]}>
      {/* Metallic Circular Base Platform */}
      <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[PILLAR_BASE_RADIUS - 0.25, PILLAR_BASE_RADIUS, 0.56, 48]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.62, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[PILLAR_GLASS_RADIUS + 0.15, PILLAR_BASE_RADIUS - 0.25, 0.22, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.22} />
      </mesh>

      {/* Base glowing cyan & golden trim rings */}
      <mesh position={[0, 0.57, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[PILLAR_BASE_RADIUS - 0.35, PILLAR_BASE_RADIUS - 0.22, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} ref={floorPulseRef}>
        <ringGeometry args={[PILLAR_BASE_RADIUS + 0.1, PILLAR_BASE_RADIUS + 0.75, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.32} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.74, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[PILLAR_GLASS_RADIUS + 0.02, PILLAR_GLASS_RADIUS + 0.14, 64]} />
        <meshBasicMaterial color="#f5b942" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Metallic Ceiling Anchor Cap */}
      <mesh position={[0, LAB_HEIGHT - 0.35, 0]}>
        <cylinderGeometry args={[PILLAR_BASE_RADIUS, PILLAR_GLASS_RADIUS + 0.2, 0.7, 48]} />
        <meshStandardMaterial color="#0f172a" metalness={0.88} roughness={0.25} />
      </mesh>
      <mesh position={[0, LAB_HEIGHT - 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[PILLAR_GLASS_RADIUS + 0.05, PILLAR_GLASS_RADIUS + 0.22, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Glowing Inner Energy Core (Cyan & Gold Dual Core) */}
      <mesh ref={coreRef} position={[0, LAB_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[PILLAR_CORE_RADIUS * 0.42, PILLAR_CORE_RADIUS * 0.42, LAB_HEIGHT - 1.3, 32]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#00f0ff"
          emissiveIntensity={1.8}
          transparent
          opacity={0.85}
          toneMapped={false}
        />
      </mesh>
      {/* Golden inner helix core */}
      <group ref={innerRotateRef} position={[0, LAB_HEIGHT / 2, 0]}>
        <mesh>
          <cylinderGeometry args={[PILLAR_CORE_RADIUS * 0.68, PILLAR_CORE_RADIUS * 0.68, LAB_HEIGHT - 2.2, 6, 8, true]} />
          <meshBasicMaterial
            color="#f5b942"
            wireframe
            transparent
            opacity={0.5}
          />
        </mesh>
        {/* Internal rotating turbine fins */}
        {[-3.2, -1.6, 0, 1.6, 3.2].map((y, idx) => (
          <group key={idx} position={[0, y, 0]} rotation={[0, idx * 0.6, 0]}>
            <mesh>
              <torusGeometry args={[PILLAR_CORE_RADIUS * 0.88, 0.045, 10, 24]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#f5b942' : '#00f0ff'}
                emissive={idx % 2 === 0 ? '#f5b942' : '#00f0ff'}
                emissiveIntensity={1.1}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
            {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((a, j) => (
              <mesh key={j} position={[Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72]} rotation={[0, -a, 0]}>
                <boxGeometry args={[0.45, 0.14, 0.07]} />
                <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Outer Rotating Mechanical Frame & Transparent Glass Layer */}
      <group ref={outerRotateRef}>
        {/* Transparent inner & outer glass cylinders */}
        <mesh position={[0, LAB_HEIGHT / 2, 0]}>
          <cylinderGeometry args={[PILLAR_CORE_RADIUS + 0.15, PILLAR_CORE_RADIUS + 0.15, LAB_HEIGHT - 1.4, 32, 1, true]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.14}
            roughness={0.08}
            metalness={0.2}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, LAB_HEIGHT / 2, 0]}>
          <cylinderGeometry args={[PILLAR_GLASS_RADIUS, PILLAR_GLASS_RADIUS, LAB_HEIGHT - 1.4, 36, 1, true]} />
          <meshPhysicalMaterial
            color="#0ea5e9"
            transparent
            opacity={0.16}
            roughness={0.05}
            metalness={0.35}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Outer metallic cage ribs */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[PILLAR_GLASS_RADIUS + 0.06, LAB_HEIGHT / 2, 0]}>
                <boxGeometry args={[0.14, LAB_HEIGHT - 1.4, 0.18]} />
                <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.24} />
              </mesh>
              <mesh position={[PILLAR_GLASS_RADIUS + 0.135, LAB_HEIGHT / 2, 0]}>
                <boxGeometry args={[0.025, LAB_HEIGHT - 2.0, 0.04]} />
                <meshBasicMaterial color={i % 2 === 0 ? '#00f0ff' : '#f5b942'} />
              </mesh>
            </group>
          );
        })}

        {/* Electrical arc struts */}
        {arcAngles.map((a, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(a) * (PILLAR_CORE_RADIUS + 0.32),
              2.2 + (i % 4) * 1.85,
              Math.sin(a) * (PILLAR_CORE_RADIUS + 0.32),
            ]}
            rotation={[0, -a, 0.35]}
          >
            <boxGeometry args={[0.62, 0.035, 0.035]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.8} />
          </mesh>
        ))}
      </group>

      {/* Independent Rotating Mechanical Rings */}
      <mesh ref={ringBotRef} position={[0, 2.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[PILLAR_GLASS_RADIUS + 0.35, 0.11, 14, 64]} />
        <meshStandardMaterial
          color="#334155"
          emissive="#00f0ff"
          emissiveIntensity={0.45}
          metalness={0.92}
          roughness={0.22}
        />
      </mesh>
      <mesh ref={ringMidRef} position={[0, LAB_HEIGHT / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[PILLAR_GLASS_RADIUS + 0.55, 0.13, 14, 64]} />
        <meshStandardMaterial
          color="#475569"
          emissive="#f5b942"
          emissiveIntensity={0.55}
          metalness={0.92}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ringTopRef} position={[0, LAB_HEIGHT - 2.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[PILLAR_GLASS_RADIUS + 0.35, 0.11, 14, 64]} />
        <meshStandardMaterial
          color="#334155"
          emissive="#00f0ff"
          emissiveIntensity={0.45}
          metalness={0.92}
          roughness={0.22}
        />
      </mesh>

      {/* Vertical Energy Streams */}
      <group ref={streamsRef}>
        {streamAngles.map((a, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(a) * (PILLAR_CORE_RADIUS + 0.08),
              LAB_HEIGHT / 2,
              Math.sin(a) * (PILLAR_CORE_RADIUS + 0.08),
            ]}
          >
            <cylinderGeometry args={[0.025, 0.025, LAB_HEIGHT - 1.7, 6]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#00f0ff' : '#f5b942'}
              transparent
              opacity={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* Floating Particles Inside Pillar */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particleCount}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          vertexColors
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Glowing Futuristic ENTRY DOOR RIGHT BELOW the Rotating Pillar */}
      <group name="pillar-base-entry-door" position={[0, 0, PILLAR_BASE_RADIUS + 0.18]}>
        {/* Outer Golden / Cyan Portal Frame */}
        <mesh position={[-1.78, 1.55, 0.08]}>
          <boxGeometry args={[0.24, 3.1, 0.28]} />
          <meshStandardMaterial color="#1e293b" emissive="#00f0ff" emissiveIntensity={0.8} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[1.78, 1.55, 0.08]}>
          <boxGeometry args={[0.24, 3.1, 0.28]} />
          <meshStandardMaterial color="#1e293b" emissive="#00f0ff" emissiveIntensity={0.8} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, 3.12, 0.08]}>
          <boxGeometry args={[3.8, 0.26, 0.3]} />
          <meshStandardMaterial color="#1e293b" emissive="#f5b942" emissiveIntensity={0.85} metalness={0.92} roughness={0.2} />
        </mesh>
        {/* Sliding Left & Right Entry Panels — Walnut Wood & Bronze */}
        <mesh ref={entryLeftDoorRef} position={[-0.82, 1.5, 0.02]}>
          <boxGeometry args={[1.6, 2.96, 0.18]} />
          <meshStandardMaterial color="#6b4423" metalness={0.14} roughness={0.55} />
        </mesh>
        <mesh ref={entryRightDoorRef} position={[0.82, 1.5, 0.02]}>
          <boxGeometry args={[1.6, 2.96, 0.18]} />
          <meshStandardMaterial color="#6b4423" metalness={0.14} roughness={0.55} />
        </mesh>
        {/* Glowing Floor Threshold leading straight into the door */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1.6]}>
          <planeGeometry args={[3.4, 3.1]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={entryDoorOpen ? 0.38 : 0.18} />
        </mesh>
      </group>

      {/* Core Light Sources */}
      <pointLight position={[0, LAB_HEIGHT * 0.5, 0]} intensity={14} distance={18} color="#00e5ff" />
      <pointLight position={[0, 2.2, 0]} intensity={7} distance={12} color="#f5b942" />
    </group>
  );
}
