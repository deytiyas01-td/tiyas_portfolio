import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ProjectileData } from '../../types/lab';

interface EnergyProjectileProps {
  projectile: ProjectileData;
  onImpact: (projectile: ProjectileData) => void;
}

const FLIGHT_DURATION = 0.26; // seconds

/**
 * Fictional cyan/golden energy pulse projectile travelling from player viewpoint
 * straight to the selected wall-mounted holographic screen.
 */
export function EnergyProjectile({ projectile, onImpact }: EnergyProjectileProps) {
  const groupRef = useRef<THREE.Group>(null);
  const impactRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);
  const impactedRef = useRef(false);

  const startVec = useRef(new THREE.Vector3(...projectile.start));
  const targetVec = useRef(new THREE.Vector3(...projectile.target));
  const currentVec = useRef(new THREE.Vector3(...projectile.start));

  useFrame((_, delta) => {
    progressRef.current += delta / FLIGHT_DURATION;
    const t = Math.min(1, progressRef.current);

    currentVec.current.lerpVectors(startVec.current, targetVec.current, t);
    if (groupRef.current) {
      groupRef.current.position.copy(currentVec.current);
      groupRef.current.lookAt(targetVec.current);
    }

    if (t >= 1 && !impactedRef.current) {
      impactedRef.current = true;
      onImpact(projectile);
    }

    if (impactRef.current && impactedRef.current) {
      const s = 1 + (progressRef.current - 1) * 8;
      impactRef.current.scale.setScalar(Math.max(0.1, s));
    }
  });

  return (
    <group>
      <group ref={groupRef} position={projectile.start}>
        {/* Energy pulse core */}
        <mesh>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        {/* Outer cyan/accent plasma sheath */}
        <mesh>
          <sphereGeometry args={[0.28, 14, 14]} />
          <meshBasicMaterial
            color={projectile.color}
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* Golden energy trail beam */}
        <mesh position={[0, 0, -0.75]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.14, 1.5, 10]} />
          <meshBasicMaterial
            color={projectile.secondaryColor}
            transparent
            opacity={0.68}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <pointLight color={projectile.color} intensity={12} distance={7} />
      </group>
      {/* Impact flash ring */}
      <mesh ref={impactRef} position={projectile.target} scale={0.01}>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshBasicMaterial
          color={projectile.color}
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
