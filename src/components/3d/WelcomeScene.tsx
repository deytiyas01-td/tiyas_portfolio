import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';

interface WelcomeSceneProps {
  onEnterLab: () => void;
  lowQuality?: boolean;
}

/**
 * Stylized 3D male futuristic character standing at center with back facing camera.
 * Black futuristic jacket, black trousers, gloves, subtle cyan/gold glowing trim.
 */
function FuturisticCharacter({ walking }: { walking: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const stepAccumRef = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (!rootRef.current) return;

    if (walking) {
      rootRef.current.position.z -= delta * 3.4;
      const swing = Math.sin(t * 9.5) * 0.45;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.65;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.65;
      rootRef.current.position.y = Math.abs(Math.sin(t * 9.5)) * 0.08;

      stepAccumRef.current += delta;
      if (stepAccumRef.current > 0.34) {
        stepAccumRef.current = 0;
        soundEngine.playFootstep();
      }
    } else {
      // Subtle breathing idle
      rootRef.current.position.y = Math.sin(t * 1.8) * 0.025;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = 0;
      if (rightArmRef.current) rightArmRef.current.rotation.x = 0;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 1.8]}>
      {/* Boots / Legs (Black futuristic trousers) */}
      <mesh ref={leftLegRef} position={[-0.2, 0.56, 0]} castShadow>
        <boxGeometry args={[0.26, 1.12, 0.28]} />
        <meshStandardMaterial color="#0b0f17" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.2, 0.56, 0]} castShadow>
        <boxGeometry args={[0.26, 1.12, 0.28]} />
        <meshStandardMaterial color="#0b0f17" metalness={0.55} roughness={0.45} />
      </mesh>

      {/* Torso (Black futuristic jacket with glowing spine accent) */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <boxGeometry args={[0.78, 0.92, 0.38]} />
        <meshStandardMaterial color="#0e1420" metalness={0.68} roughness={0.32} />
      </mesh>
      {/* Glowing cyan back spine trim */}
      <mesh position={[0, 1.56, 0.2]}>
        <boxGeometry args={[0.055, 0.68, 0.02]} />
        <meshBasicMaterial color="#00f0ff" />
      </mesh>
      {/* Golden shoulder accents */}
      <mesh position={[-0.36, 1.96, 0.04]}>
        <boxGeometry args={[0.18, 0.1, 0.42]} />
        <meshStandardMaterial color="#f5b942" emissive="#f5b942" emissiveIntensity={0.35} metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0.36, 1.96, 0.04]}>
        <boxGeometry args={[0.18, 0.1, 0.42]} />
        <meshStandardMaterial color="#f5b942" emissive="#f5b942" emissiveIntensity={0.35} metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Arms + Gloves */}
      <mesh ref={leftArmRef} position={[-0.52, 1.52, 0]} castShadow>
        <boxGeometry args={[0.2, 0.84, 0.22]} />
        <meshStandardMaterial color="#0b0f17" metalness={0.6} roughness={0.38} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.52, 1.52, 0]} castShadow>
        <boxGeometry args={[0.2, 0.84, 0.22]} />
        <meshStandardMaterial color="#0b0f17" metalness={0.6} roughness={0.38} />
      </mesh>

      {/* Collar & Head (facing away from camera toward WELCOME TO TIYAS LAB) */}
      <mesh position={[0, 2.06, 0]}>
        <cylinderGeometry args={[0.2, 0.24, 0.16, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.34, 0]} castShadow>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#171e2c" metalness={0.45} roughness={0.55} />
      </mesh>
      {/* Futuristic visor rim visible from side angle */}
      <mesh position={[0, 2.35, -0.18]}>
        <boxGeometry args={[0.34, 0.07, 0.1]} />
        <meshBasicMaterial color="#00f0ff" />
      </mesh>
    </group>
  );
}

function WelcomePlatformWorld({ walking, lowQuality }: { walking: boolean; lowQuality: boolean }) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = lowQuality ? 120 : 280;

  const positions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 34;
      arr[i * 3 + 1] = 0.5 + Math.random() * 14;
      arr[i * 3 + 2] = -20 + Math.random() * 34;
    }
    return arr;
  }, [particleCount]);

  // Background futuristic skyline towers
  const buildings = useMemo(
    () => [
      { x: -18, z: -22, w: 4.2, h: 20 },
      { x: -13, z: -26, w: 3.6, h: 28 },
      { x: -8, z: -30, w: 5.0, h: 22 },
      { x: 9, z: -28, w: 4.6, h: 25 },
      { x: 14, z: -24, w: 3.8, h: 19 },
      { x: 19, z: -22, w: 4.4, h: 24 },
      { x: -24, z: -14, w: 4.0, h: 16 },
      { x: 24, z: -14, w: 4.0, h: 18 },
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.25;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.18;
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.04;
    }
    if (walking) {
      state.camera.position.z = Math.max(-2.5, state.camera.position.z - delta * 3.8);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, 2.3, delta * 1.4);
      state.camera.lookAt(0, 2.8, -14);
    } else {
      state.camera.position.x = Math.sin(t * 0.35) * 0.45;
      state.camera.position.y = 2.65 + Math.cos(t * 0.4) * 0.08;
      state.camera.position.z = 7.4;
      state.camera.lookAt(0, 2.6, -8);
    }
  });

  return (
    <>
      <color attach="background" args={['#020612']} />
      <fog attach="fog" args={['#020612', 14, 48]} />

      <ambientLight intensity={0.45} color="#7dd3fc" />
      <directionalLight position={[6, 12, 8]} intensity={1.1} color="#fde68a" />
      <pointLight position={[0, 4.5, -5]} intensity={18} distance={26} color="#f5b942" />
      <pointLight position={[0, 1.2, 1.8]} intensity={9} distance={14} color="#00f0ff" />

      {/* Enormous Futuristic Circular Metallic Platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#071121" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Cyan & Golden Energy Rings on Floor */}
      <mesh ref={ring1Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.8]}>
        <ringGeometry args={[2.1, 2.28, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1.8]}>
        <ringGeometry args={[3.6, 3.74, 64]} />
        <meshBasicMaterial color="#f5b942" transparent opacity={0.68} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -2]}>
        <ringGeometry args={[9.5, 9.75, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* Giant Portal Arch Ring Behind Golden Text */}
      <mesh position={[0, 3.8, -11]}>
        <torusGeometry args={[6.2, 0.14, 16, 72]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00f0ff"
          emissiveIntensity={1.2}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 3.8, -11.3]}>
        <torusGeometry args={[7.1, 0.08, 12, 72]} />
        <meshStandardMaterial
          color="#f5b942"
          emissive="#f5b942"
          emissiveIntensity={1.0}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Giant 3D Golden Text: WELCOME TO / TIYAS LAB */}
      <Float speed={1.2} rotationIntensity={0.02} floatIntensity={0.18}>
        <Text
          position={[0, 4.95, -9.2]}
          fontSize={0.92}
          letterSpacing={0.18}
          color="#f5b942"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/orbitron/v31/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyGy6BoWgz.woff2"
        >
          WELCOME TO
          <meshStandardMaterial
            color="#f5c95e"
            emissive="#d97706"
            emissiveIntensity={0.65}
            metalness={0.95}
            roughness={0.16}
          />
        </Text>
        <Text
          position={[0, 3.55, -9.0]}
          fontSize={1.78}
          letterSpacing={0.22}
          color="#fde047"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/orbitron/v31/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyGy6BoWgz.woff2"
        >
          TIYAS LAB
          <meshStandardMaterial
            color="#f8d26b"
            emissive="#f59e0b"
            emissiveIntensity={0.85}
            metalness={0.96}
            roughness={0.14}
          />
        </Text>
      </Float>

      {/* Male 3D Character facing away from camera */}
      <FuturisticCharacter walking={walking} />

      {/* Futuristic Skyline Buildings */}
      {buildings.map((b, idx) => (
        <group key={idx} position={[b.x, b.h / 2 - 1, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#091326" metalness={0.78} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, b.w / 2 + 0.04]}>
            <boxGeometry args={[0.14, b.h - 2, 0.04]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#00f0ff' : '#f5b942'} />
          </mesh>
        </group>
      ))}

      {/* Floating Golden Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.13}
          color="#f5b942"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

export function WelcomeScene({ onEnterLab, lowQuality = false }: WelcomeSceneProps) {
  const [walking, setWalking] = useState(false);

  const handleLetsGo = () => {
    if (walking) return;
    soundEngine.unlock();
    soundEngine.playWelcomeTransition();
    setWalking(true);
    // Cinematic camera walk-in transition into the indoor circular laboratory
    window.setTimeout(() => {
      onEnterLab();
    }, 1850);
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#020612]">
      <Canvas
        shadows={!lowQuality}
        dpr={lowQuality ? [1, 1.25] : [1, 2]}
        camera={{ fov: 56, near: 0.1, far: 100, position: [0, 2.65, 7.4] }}
      >
        <WelcomePlatformWorld walking={walking} lowQuality={lowQuality} />
      </Canvas>

      {/* Bottom CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: walking ? 0 : 1, y: walking ? 18 : 0 }}
        transition={{ duration: 0.4 }}
        className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-3"
      >
        <button
          type="button"
          onClick={handleLetsGo}
          disabled={walking}
          className="group px-10 py-4 bg-slate-950/75 hover:bg-amber-500/20 border border-amber-400/80 text-amber-200 font-display text-sm sm:text-base font-bold tracking-[0.26em] uppercase backdrop-blur-md neon-gold-glow transition-all cursor-pointer flex items-center gap-2"
        >
          <span>LET&apos;S GO</span>
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
        <p className="font-mono-tech text-[11px] tracking-[0.22em] text-cyan-200/65">
          ENTER. EXPLORE. BREAK THE BOUNDARIES.
        </p>
      </motion.div>

      {/* Smooth cinematic fade to lab at end of walk */}
      {walking && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="fixed inset-0 bg-[#020611] z-50 pointer-events-none"
        />
      )}
    </div>
  );
}
