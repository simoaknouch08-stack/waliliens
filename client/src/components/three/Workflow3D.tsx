/**
 * WALILIENS — holographic workflow nodes (CLIENT → AI STRATEGY → AUTOMATION → RESULTS).
 * Energy travels along cyan connection lines based on scroll progress (controlled externally).
 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { WorkflowNode } from "./workflowNodes";

export type { WorkflowNode };

interface Workflow3DProps {
  /** scroll progress 0..1 — how far the energy has traveled */
  progress: number;
}

const NODE_POSITIONS: [number, number, number][] = [
  [-3.6, 0, 0],
  [-1.2, 0.15, 0.3],
  [1.2, 0, -0.3],
  [3.6, 0.15, 0],
];

export default function Workflow3D({ progress }: Workflow3DProps) {
  const energyRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);
  const nodeRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state, delta) => {
    timeRef.current += delta;
    // pulse each node
    nodeRefs.current.forEach((m, i) => {
      if (!m) return;
      const s = 1 + Math.sin(state.clock.elapsedTime * 1.4 + i * 1.3) * 0.04;
      m.scale.setScalar(s);
    });
    if (energyRef.current) {
      const geo = energyRef.current.geometry as THREE.BufferGeometry;
      const pos = geo.attributes.position as THREE.BufferAttribute;
      // distribute particles along the path up to `progress`
      const segs = 60;
      for (let i = 0; i < segs; i++) {
        const t = (i / (segs - 1)) * 3; // 3 segments between 4 nodes
        const active = t / 3 <= progress;
        const p = getPointOnPath(t);
        const jitter = active ? 0.06 : 0;
        pos.setXYZ(
          i,
          p.x + (Math.random() - 0.5) * jitter,
          p.y + Math.sin(timeRef.current * 4 + i) * 0.05 + (Math.random() - 0.5) * jitter,
          p.z + (Math.random() - 0.5) * jitter
        );
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* connection lines */}
      {[0, 1, 2].map((i) => {
        const a = NODE_POSITIONS[i];
        const b = NODE_POSITIONS[i + 1];
        const lit = i / 3 <= progress;
        return (
          <line key={i}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[new Float32Array([...a, ...b]), 3]}
              />
            </bufferGeometry>
            <lineBasicMaterial
              color={lit ? "#00D9FF" : "#0a2436"}
              transparent
              opacity={lit ? 0.85 : 0.35}
            />
          </line>
        );
      })}

      {/* energy particles along path */}
      <points ref={energyRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(180), 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#00D9FF"
          size={0.07}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* nodes: holographic glass octahedrons */}
      {NODE_POSITIONS.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) nodeRefs.current[i] = el;
          }}
          position={p}>
          <octahedronGeometry args={[0.6, 0]} />
          <meshPhysicalMaterial
            color="#04111b"
            metalness={0.4}
            roughness={0.2}
            transmission={0.4}
            thickness={0.5}
            emissive="#00BFFF"
            emissiveIntensity={i / 3 <= progress ? 0.65 : 0.22}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}

      <pointLight color="#00D9FF" intensity={1.5} distance={12} position={[0, 2, 2]} />
      <ambientLight intensity={0.3} color="#8a9aa8" />
    </group>
  );
}

function getPointOnPath(t: number): { x: number; y: number; z: number } {
  const seg = Math.min(Math.floor(t), 2);
  const frac = t - seg;
  const a = NODE_POSITIONS[seg];
  const b = NODE_POSITIONS[seg + 1];
  return {
    x: a[0] + (b[0] - a[0]) * frac,
    y: a[1] + (b[1] - a[1]) * frac,
    z: a[2] + (b[2] - a[2]) * frac,
  };
}
