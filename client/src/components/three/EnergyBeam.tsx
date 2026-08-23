/**
 * WALILIENS — vertical cyan energy beam (shader cylinder).
 * Controlled intensity, travels upward. Used in Hero & Space sections.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface EnergyBeamProps {
  position?: [number, number, number];
  height?: number;
  intensity?: number;
}

export default function EnergyBeam({
  position = [0, 0, 0],
  height = 12,
  intensity = 1,
}: EnergyBeamProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uHeight: { value: height },
          uIntensity: { value: intensity },
        },
        vertexShader: `
          varying vec2 vUv;
          void main(){
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }`,
        fragmentShader: `
          uniform float uTime;
          uniform float uHeight;
          uniform float uIntensity;
          varying vec2 vUv;
          void main(){
            float pulse = sin(vUv.y * 40.0 - uTime * 6.0) * 0.5 + 0.5;
            float core = smoothstep(0.5, 0.0, abs(vUv.x - 0.5));
            core = pow(core, 2.0);
            float edge = 1.0 - smoothstep(0.0, 0.35, abs(vUv.x - 0.5));
            float flicker = 0.85 + 0.15 * sin(uTime * 3.0 + vUv.y * 10.0);
            float alpha = (core * 0.95 + edge * 0.25 * pulse) * uIntensity * flicker;
            alpha *= smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
            vec3 col = mix(vec3(0.0,0.85,1.0), vec3(1.0), core * 0.5);
            gl_FragColor = vec4(col, alpha * 0.85);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [height, intensity]
  );

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={position}>
      <cylinderGeometry args={[0.03, 0.14, height, 16, 1, true]} />
      <primitive object={material} attach="material" ref={matRef} />
    </mesh>
  );
}
