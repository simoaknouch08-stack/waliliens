import { Canvas } from "@react-three/fiber";
import Canvas3DBoundary from "@/components/ui/Canvas3DBoundary";
import Workflow3D from "./Workflow3D";

interface ProcessCanvasProps {
  progress: number;
  fallback: React.ReactNode;
}

export default function ProcessCanvas({ progress, fallback }: ProcessCanvasProps) {
  return (
    <Canvas3DBoundary fallback={fallback}>
      <Canvas
        camera={{ position: [0, 0.6, 6.2], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}>
        <Workflow3D progress={progress} />
      </Canvas>
    </Canvas3DBoundary>
  );
}
