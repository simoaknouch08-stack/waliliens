/**
 * WALILIENS — ambient particle field (stars / dust).
 * Restrained, tiny particles, very slow drift. Optimized geometry.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleFieldProps {
  count?: number;
  spread?: number;
  color?: string;
  size?: number;
  speed?: number;
}

export default function ParticleField({
  count = 600,
  spread = 40,
  color = "#00D9FF",
  size = 0.05,
  speed = 0.02,
}: ParticleFieldProps) {
  const ref = useRef<THREE.Points>(null);

  const [positions, sizes] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
      s[i] = Math.random() * 0.8 + 0.2;
    }
    return [pos, s];
  }, [count, spread]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const t = delta * speed;
    ref.current.rotation.y += t * 0.3;
    ref.current.rotation.x += t * 0.08;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        sizeAttenuation
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
