import { Canvas } from "@react-three/fiber";
import Canvas3DBoundary from "@/components/ui/Canvas3DBoundary";
import EarthScene from "./EarthScene";
import ParticleField from "./ParticleField";
import WaliliensLogo3D from "./WaliliensLogo3D";

export default function VisionCanvas({ fallback }: { fallback: React.ReactNode }) {
  return (
    <Canvas3DBoundary fallback={fallback}>
      <Canvas
        camera={{ position: [0, 0.35, 5.2], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}>
        <ParticleField count={220} spread={26} size={0.045} speed={0.01} />
        <EarthScene distance={3.4} rotateSpeed={0.012} />
        <WaliliensLogo3D position={[0.5, 1.45, 0]} scale={0.85} />
      </Canvas>
    </Canvas3DBoundary>
  );
}
