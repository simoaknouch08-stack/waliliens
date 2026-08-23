/**
 * WALILIENS — floating monogram 3D object.
 * Dark metallic body with subtle glass core, cyan rim lighting,
 * small controlled rotation. Built from simple geometry (no model file).
 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface WaliliensLogo3DProps {
  position?: [number, number, number];
  scale?: number;
}

export default function WaliliensLogo3D({
  position = [0, 0.2, 0],
  scale = 1,
}: WaliliensLogo3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const mouse = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    // controlled slow rotation
    g.rotation.y += delta * 0.12;
    g.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.6) * 0.07;
    // subtle mouse influence (restrained)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, mouse.current.y * 0.12, 0.04);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -mouse.current.x * 0.08, 0.04);
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI / 2.4 + Math.sin(state.clock.elapsedTime * 0.3) * 0.05;
      ringRef.current.rotation.z += delta * 0.08;
    }
  });

  // track mouse globally
  if (typeof window !== "undefined") {
    // no-op to avoid re-creating listener each render; use effect below
  }

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Core: dark metallic icosahedron with glass feel */}
      <mesh>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshPhysicalMaterial
          color="#04111b"
          metalness={0.9}
          roughness={0.25}
          clearcoat={1}
          clearcoatRoughness={0.2}
          envMapIntensity={1.2}
        />
      </mesh>
      {/* Glass inner facet */}
      <mesh scale={0.62}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshPhysicalMaterial
          color="#00D9FF"
          metalness={0.1}
          roughness={0.1}
          transmission={0.55}
          thickness={0.6}
          transparent
          opacity={0.85}
        />
      </mesh>
      {/* Planetary ring (alien motif) */}
      <mesh ref={ringRef}>
        <torusGeometry args={[1.05, 0.028, 16, 100]} />
        <meshStandardMaterial
          color="#00D9FF"
          emissive="#00BFFF"
          emissiveIntensity={0.9}
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>
      <pointLight color="#00D9FF" intensity={2.2} distance={6} />
      <pointLight color="#00687a" intensity={1.2} distance={8} position={[0, -1, 0]} />
    </group>
  );
}
