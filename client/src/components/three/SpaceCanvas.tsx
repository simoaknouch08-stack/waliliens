import { Canvas } from "@react-three/fiber";
import Canvas3DBoundary from "@/components/ui/Canvas3DBoundary";
import EarthScene from "./EarthScene";
import EnergyBeam from "./EnergyBeam";
import ParticleField from "./ParticleField";

export default function SpaceCanvas() {
  return (
    <Canvas3DBoundary fallback={null}>
      <Canvas
        camera={{ position: [0, 0.6, 4.2], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}>
        <ParticleField count={140} spread={20} size={0.04} speed={0.008} />
        <group position={[1.2, 0.1, 0]} scale={0.95}>
          <EarthScene distance={3.4} rotateSpeed={0.01} showAtmosphere />
          <EnergyBeam position={[0.45, 1.9, 0.2]} height={7} intensity={1.1} />
        </group>
      </Canvas>
    </Canvas3DBoundary>
  );
}
