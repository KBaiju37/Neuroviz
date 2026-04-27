'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useMemo, useRef } from 'react';

interface ElectrodeDef {
  name: string;
  position: [number, number, number];
}

const ELECTRODES: ElectrodeDef[] = [
  { name: 'Fp1', position: [-0.3, 1.1, 1.1] }, { name: 'Fp2', position: [0.3, 1.1, 1.1] },
  { name: 'Fz', position: [0, 1.25, 0.8] },
  { name: 'Cz', position: [0, 1.45, 0] },
  { name: 'Pz', position: [0, 1.25, -0.8] },
  { name: 'F3', position: [-0.6, 1.1, 0.8] },
  { name: 'F4', position: [0.6, 1.1, 0.8] },
  { name: 'C3', position: [-0.9, 1.25, 0] },
  { name: 'C4', position: [0.9, 1.25, 0] },
  { name: 'P3', position: [-0.6, 1.1, -0.8] },
  { name: 'P4', position: [0.6, 1.1, -0.8] },
  { name: 'O1', position: [-0.4, 0.8, -1.2] },
  { name: 'O2', position: [0.4, 0.8, -1.2] },
  { name: 'F7', position: [-0.8, 0.8, 0.8] },
  { name: 'F8', position: [0.8, 0.8, 0.8] },
  { name: 'T7', position: [-1.2, 0.8, 0] },
  { name: 'T8', position: [1.2, 0.8, 0] },
  { name: 'P7', position: [-0.8, 0.8, -0.8] },
  { name: 'P8', position: [0.8, 0.8, -0.8] },
];

export function Brain3D({ activityLevels = {} }: { activityLevels?: Record<string, number> }) {
  const brainRef = useRef<THREE.Mesh>(null!);
  
  // Calculate global activity for brain mesh distortion
  const globalActivity = useMemo(() => {
    const levels = Object.values(activityLevels);
    if (levels.length === 0) return 0;
    return levels.reduce((a, b) => a + b, 0) / levels.length;
  }, [activityLevels]);

  // Connectivity lines between nodes with high activity
  const connections = useMemo(() => {
    const highNodes = ELECTRODES.filter(el => (activityLevels[el.name] || 0) > 60);
    const lines = [];
    for (let i = 0; i < highNodes.length; i++) {
      for (let j = i + 1; j < highNodes.length; j++) {
        lines.push({
          start: highNodes[i].position,
          end: highNodes[j].position,
          intensity: (activityLevels[highNodes[i].name] + activityLevels[highNodes[j].name]) / 200
        });
      }
    }
    return lines;
  }, [activityLevels]);

  return (
    <div className="w-full h-full min-h-[500px] bg-gray-900 rounded-lg overflow-hidden relative shadow-inner">
      <Canvas camera={{ position: [0, 2, 4], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <OrbitControls makeDefault enablePan={false} minDistance={2} maxDistance={6} />
        
        {/* Abstract Brain Model */}
        <Sphere args={[1.3, 64, 64]} ref={brainRef}>
          <MeshDistortMaterial 
            color="#e0e7ff" 
            attach="material" 
            distort={0.05 + globalActivity / 500} 
            speed={0.2 + globalActivity / 100} 
            roughness={0.2} 
            metalness={0.8}
            transparent 
            opacity={0.6} 
          />
        </Sphere>

        {/* Connectivity Lines */}
        {connections.map((line, idx) => (
          <Line
            key={`line-${idx}`}
            points={[line.start, line.end]}
            color="#ef4444"
            lineWidth={1 + line.intensity * 3}
            transparent
            opacity={0.1 + line.intensity * 0.4}
          />
        ))}

        {/* Electrodes */}
        {ELECTRODES.map((el) => {
          const intensity = Math.min(1, (activityLevels[el.name] || 0) / 100);
          // Interpolate color from blue (low) to red (high)
          const r = Math.floor(59 + intensity * (239 - 59));
          const g = Math.floor(130 - intensity * (130 - 68));
          const b = Math.floor(246 - intensity * (246 - 68));
          const color = `rgb(${r}, ${g}, ${b})`;
          
          return (
            <group key={el.name} position={new THREE.Vector3(...el.position)}>
              {/* Core Node */}
              <mesh>
                <sphereGeometry args={[0.04 + intensity * 0.04, 16, 16]} />
                <meshStandardMaterial 
                  color={color} 
                  emissive={color}
                  emissiveIntensity={0.5 + intensity * 3}
                />
              </mesh>
              
              {/* Outer Glow / Halo */}
              {intensity > 0.3 && (
                <mesh>
                  <sphereGeometry args={[0.1 + intensity * 0.1, 16, 16]} />
                  <meshStandardMaterial 
                    color={color} 
                    transparent 
                    opacity={0.1 * intensity}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </group>
          );
        })}
      </Canvas>
      <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded text-sm backdrop-blur-sm">
        Interactive 3D View (Drag to rotate)
      </div>
    </div>
  );
}
