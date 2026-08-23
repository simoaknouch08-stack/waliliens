/**
 * WALILIENS — Earth from space scene (Vision & Space sections).
 * Slow rotation, thin cyan rim light via Fresnel, subtle atmosphere glow.
 * Uses procedural geometry (no heavy model).
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface EarthSceneProps {
  /** camera z position */
  distance?: number;
  /** slow rotation multiplier */
  rotateSpeed?: number;
  showAtmosphere?: boolean;
}

export default function EarthScene({
  distance = 3.4,
  rotateSpeed = 0.015,
  showAtmosphere = true,
}: EarthSceneProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  const atmosRef = useRef<THREE.Mesh>(null);
  const mouse = useRef({ x: 0, y: 0 });

  const atmosMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPosition;
          void main(){
            vNormal = normalize(normalMatrix * normal);
            vPosition = (modelViewMatrix * vec4(position,1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }`,
        fragmentShader: `
          varying vec3 vNormal;
          varying vec3 vPosition;
          void main(){
            vec3 viewDir = normalize(-vPosition);
            float rim = 1.0 - max(dot(viewDir, vNormal), 0.0);
            rim = pow(rim, 3.2);
            gl_FragColor = vec4(0.0, 0.85, 1.0, rim * 0.9);
          }`,
        transparent: true,
        side: THREE.FrontSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((state, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * rotateSpeed;
      // subtle mouse influence
      earthRef.current.rotation.x =
        THREE.MathUtils.lerp(earthRef.current.rotation.x, mouse.current.y * 0.08, 0.03);
      earthRef.current.rotation.z =
        THREE.MathUtils.lerp(earthRef.current.rotation.z, -mouse.current.x * 0.05, 0.03);
    }
    if (atmosRef.current) {
      atmosRef.current.rotation.y = earthRef.current?.rotation.y ?? 0;
    }
  });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <group>
      <mesh ref={earthRef} position={[0, -0.55, 0]}>
        <sphereGeometry args={[1.9, 64, 64]} />
        <meshStandardMaterial
          color="#061728"
          roughness={0.78}
          metalness={0.28}
          emissive={new THREE.Color("#003c52")}
          emissiveIntensity={0.24}
        />
      </mesh>
      <mesh position={[0, -0.55, 0]} scale={1.003}>
        <sphereGeometry args={[1.9, 48, 48]} />
        <meshBasicMaterial
          color="#00bfff"
          wireframe
          transparent
          opacity={0.055}
          depthWrite={false}
        />
      </mesh>
      {showAtmosphere && (
        <mesh ref={atmosRef} position={[0, -0.55, 0]} material={atmosMat}>
          <sphereGeometry args={[2.12, 48, 48]} />
        </mesh>
      )}
      <directionalLight position={[3, 2, 2]} intensity={0.6} color="#ffffff" />
      <ambientLight intensity={0.25} color="#8a9aa8" />
      <pointLight position={[-4, 1, -2]} intensity={0.35} color="#00BFFF" />
    </group>
  );
}
