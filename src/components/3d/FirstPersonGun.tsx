import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface FirstPersonGunProps {
  visible: boolean;
  isTargeted: boolean;
  targetAccent?: string;
  firePulseCount: number;
  muzzleWorldPosRef: React.MutableRefObject<THREE.Vector3>;
}

/**
 * First-person futuristic sci-fi energy blaster attached to the player's camera
 * so the visitor sees themselves holding the gun in their own right hand.
 * - Gentle breathing sway
 * - Glow intensifies when a screen is targeted
 * - Recoil kick + muzzle flash when fired
 * - Updates `muzzleWorldPosRef` every frame so energy projectiles launch from the barrel tip
 */
export function FirstPersonGun({
  visible,
  isTargeted,
  targetAccent = '#00f0ff',
  firePulseCount,
  muzzleWorldPosRef,
}: FirstPersonGunProps) {
  const { camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const gunBodyRef = useRef<THREE.Group>(null);
  const muzzleMarkerRef = useRef<THREE.Object3D>(null);
  const flashMeshRef = useRef<THREE.Mesh>(null);
  const flashLightRef = useRef<THREE.PointLight>(null);

  const lastFireRef = useRef(0);
  const recoilRef = useRef(0);
  const flashRef = useRef(0);
  const tmpPos = useRef(new THREE.Vector3());
  const tmpQuat = useRef(new THREE.Quaternion());
  const muzzleOffset = useRef(new THREE.Vector3(0.32, -0.22, -0.98));

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(0.05, delta);

    // Trigger recoil + muzzle flash on each new fire event
    if (firePulseCount !== lastFireRef.current) {
      lastFireRef.current = firePulseCount;
      recoilRef.current = 1.0;
      flashRef.current = 1.0;
    }

    recoilRef.current = Math.max(0, recoilRef.current - dt * 6.5);
    flashRef.current = Math.max(0, flashRef.current - dt * 11.0);

    if (!rootRef.current) return;

    // Anchor gun strictly to camera transform
    rootRef.current.position.copy(camera.position);
    rootRef.current.quaternion.copy(camera.quaternion);
    rootRef.current.visible = visible;

    // Subtle natural hand breathing + recoil kick
    if (gunBodyRef.current) {
      const swayX = Math.sin(t * 1.4) * 0.008;
      const swayY = Math.cos(t * 2.1) * 0.007;
      gunBodyRef.current.position.set(
        0.34 + swayX,
        -0.29 + swayY + recoilRef.current * 0.025,
        -0.56 + recoilRef.current * 0.14
      );
      gunBodyRef.current.rotation.set(
        0.04 + recoilRef.current * 0.16,
        -0.08,
        Math.sin(t * 1.4) * 0.012
      );
    }

    // Muzzle flash scale & light intensity
    if (flashMeshRef.current) {
      const s = 0.01 + flashRef.current * 0.34;
      flashMeshRef.current.scale.set(s, s, s * 1.4);
      flashMeshRef.current.rotation.z = t * 24;
      flashMeshRef.current.visible = flashRef.current > 0.05;
    }
    if (flashLightRef.current) {
      flashLightRef.current.intensity = flashRef.current * 14;
    }

    // Update exact world-space muzzle tip for projectile spawn
    if (muzzleMarkerRef.current) {
      muzzleMarkerRef.current.getWorldPosition(muzzleWorldPosRef.current);
    } else {
      camera.getWorldPosition(tmpPos.current);
      camera.getWorldQuaternion(tmpQuat.current);
      muzzleWorldPosRef.current.copy(muzzleOffset.current).applyQuaternion(tmpQuat.current).add(tmpPos.current);
    }
  });

  const energyColor = isTargeted ? targetAccent : '#00f0ff';

  return (
    <group ref={rootRef} name="first-person-energy-gun">
      <group ref={gunBodyRef} position={[0.34, -0.29, -0.56]} rotation={[0.04, -0.08, 0]}>
        {/* Lower Grip / Hand Hold — Dark Brown */}
        <mesh position={[0, -0.14, 0.16]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[0.068, 0.18, 0.085]} />
          <meshStandardMaterial color="#5c3317" metalness={0.2} roughness={0.62} />
        </mesh>

        {/* Tactical Stock extending toward right shoulder — Rich Brown */}
        <mesh position={[0, -0.02, 0.34]} rotation={[-0.08, 0, 0]}>
          <boxGeometry args={[0.06, 0.085, 0.28]} />
          <meshStandardMaterial color="#6b3e1e" metalness={0.22} roughness={0.55} />
        </mesh>

        {/* Gloved Left Support Hand & Black Futuristic Jacket Sleeve (matches sample image) */}
        <group position={[-0.09, -0.075, -0.1]} rotation={[0.18, 0.42, -0.22]}>
          {/* Gloved hand cradling rifle fore-end */}
          <mesh position={[0.04, 0.02, -0.02]}>
            <boxGeometry args={[0.095, 0.085, 0.12]} />
            <meshStandardMaterial color="#0b1019" metalness={0.5} roughness={0.65} />
          </mesh>
          {/* Glowing cyan wrist cuff strip */}
          <mesh position={[-0.015, -0.005, 0.055]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.098, 0.082, 0.022]} />
            <meshBasicMaterial color="#00f0ff" />
          </mesh>
          {/* Black ribbed futuristic jacket sleeve */}
          <mesh position={[-0.08, -0.09, 0.2]} rotation={[0.42, -0.25, 0.18]}>
            <boxGeometry args={[0.12, 0.115, 0.34]} />
            <meshStandardMaterial color="#090d16" metalness={0.42} roughness={0.68} />
          </mesh>
        </group>

        {/* Right Trigger Hand */}
        <mesh position={[0.025, -0.12, 0.19]}>
          <boxGeometry args={[0.09, 0.09, 0.11]} />
          <meshStandardMaterial color="#0b1019" metalness={0.5} roughness={0.65} />
        </mesh>

        {/* Main Receiver Body — Rich Walnut Brown */}
        <mesh position={[0, -0.01, 0.02]}>
          <boxGeometry args={[0.095, 0.105, 0.42]} />
          <meshStandardMaterial color="#7c4724" metalness={0.22} roughness={0.48} />
        </mesh>

        {/* Sleek Top Shroud — Warm Caramel Brown */}
        <mesh position={[0, 0.052, -0.03]}>
          <boxGeometry args={[0.072, 0.032, 0.46]} />
          <meshStandardMaterial color="#9c5e33" metalness={0.24} roughness={0.44} />
        </mesh>

        {/* Golden Trim Accent Strips */}
        <mesh position={[-0.05, 0.01, -0.02]}>
          <boxGeometry args={[0.01, 0.02, 0.36]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.65} metalness={0.45} roughness={0.28} />
        </mesh>
        <mesh position={[0.05, 0.01, -0.02]}>
          <boxGeometry args={[0.01, 0.02, 0.36]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.65} metalness={0.45} roughness={0.28} />
        </mesh>

        {/* Glowing Plasma Core Chamber */}
        <mesh position={[0, 0.005, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.28, 16]} />
          <meshStandardMaterial
            color={energyColor}
            emissive={energyColor}
            emissiveIntensity={isTargeted ? 2.4 : 1.4}
            toneMapped={false}
          />
        </mesh>

        {/* Dual Futuristic Railgun Barrel Prongs — Brown */}
        <mesh position={[-0.038, 0.008, -0.32]}>
          <boxGeometry args={[0.022, 0.048, 0.32]} />
          <meshStandardMaterial color="#6b3e1e" metalness={0.25} roughness={0.45} />
        </mesh>
        <mesh position={[0.038, 0.008, -0.32]}>
          <boxGeometry args={[0.022, 0.048, 0.32]} />
          <meshStandardMaterial color="#6b3e1e" metalness={0.25} roughness={0.45} />
        </mesh>

        {/* Inner Glowing Energy Rails */}
        <mesh position={[-0.024, 0.008, -0.32]}>
          <boxGeometry args={[0.006, 0.014, 0.3]} />
          <meshBasicMaterial color={energyColor} />
        </mesh>
        <mesh position={[0.024, 0.008, -0.32]}>
          <boxGeometry args={[0.006, 0.014, 0.3]} />
          <meshBasicMaterial color={energyColor} />
        </mesh>

        {/* Holographic Iron Sight Ring on Top */}
        <mesh position={[0, 0.095, 0.08]}>
          <torusGeometry args={[0.028, 0.004, 10, 24]} />
          <meshBasicMaterial color={energyColor} transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0.095, 0.08]}>
          <sphereGeometry args={[0.004, 8, 8]} />
          <meshBasicMaterial color="#f5b942" />
        </mesh>

        {/* Emitter Ring at Barrel Tip */}
        <mesh position={[0, 0.008, -0.47]}>
          <torusGeometry args={[0.032, 0.006, 10, 24]} />
          <meshBasicMaterial color={energyColor} />
        </mesh>

        {/* Invisible Muzzle World-Space Marker */}
        <object3D ref={muzzleMarkerRef} position={[0, 0.008, -0.5]} />

        {/* Muzzle Flash Mesh & Light */}
        <mesh ref={flashMeshRef} position={[0, 0.008, -0.52]} visible={false}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshBasicMaterial
            color={energyColor}
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <pointLight
          ref={flashLightRef}
          position={[0, 0.01, -0.55]}
          color={energyColor}
          intensity={0}
          distance={6}
        />

        {/* Subtle ambient hand glow */}
        <pointLight position={[0, 0.05, -0.15]} color={energyColor} intensity={0.85} distance={1.8} />
      </group>
    </group>
  );
}
