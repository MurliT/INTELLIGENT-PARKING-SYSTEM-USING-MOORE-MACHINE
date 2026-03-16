import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Text, Plane, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const Gate = ({ position, rotation, isOpen, color }) => {
  const meshRef = useRef();
  
  useFrame((state, delta) => {
    const targetRotation = isOpen ? Math.PI / 2 : 0;
    meshRef.current.rotation.z = THREE.MathUtils.lerp(
      meshRef.current.rotation.z, 
      targetRotation, 
      delta * 5
    );
  });

  return (
    <group position={position} rotation={rotation}>
      <Cylinder args={[0.2, 0.2, 2, 16]} position={[-1, 1, 0]} material-color="#334155" />
      <group position={[-1, 1.5, 0]} ref={meshRef}>
        <Box args={[4, 0.15, 0.1]} position={[1.8, 0, 0]}>
          <meshStandardMaterial color={color || '#e2e8f0'} />
        </Box>
      </group>
    </group>
  );
};

const ParkingSlot = ({ position, isOccupied, index }) => {
  return (
    <group position={position}>
      <Plane args={[3, 5]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#1e293b" />
      </Plane>
      <Box args={[3.2, 0.1, 5.2]} position={[0, 0, 0]} material-color="#0f172a" />
      <Box args={[0.1, 0.02, 5]} position={[-1.5, 0.02, 0]} material-color="#ffffff" />
      <Box args={[0.1, 0.02, 5]} position={[1.5, 0.02, 0]} material-color="#ffffff" />
      
      <Text position={[0, 0.05, -2]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.5} color="#475569">
        P{index + 1}
      </Text>

      {isOccupied && (
        <group position={[0, 0.5, 0]}>
          <Box args={[1.8, 1, 3.8]} castShadow>
            <meshStandardMaterial color={['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][index % 5]} />
          </Box>
          <Box args={[1.4, 0.6, 2]} position={[0, 0.8, -0.2]} castShadow>
            <meshStandardMaterial color="#0f172a" />
          </Box>
        </group>
      )}
    </group>
  );
};

const Floor = () => (
  <group>
    <Plane args={[50, 50]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial color="#0b0f19" />
    </Plane>
    {/* Main Road connecting gates */}
    <Plane args={[12, 30]} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial color="#334155" />
    </Plane>
    {/* Parking Lane */}
    <Plane args={[30, 8]} position={[0, 0.02, -8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial color="#1e293b" />
    </Plane>
  </group>
);

const SimulatorContent = ({ machineState }) => {
  const out = machineState?.output || {};
  const slots = machineState?.available_slots ?? 5;
  const maxSlots = 5;
  const occupiedCount = maxSlots - slots;

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={2} castShadow shadow-mapSize={[2048, 2048]} />
      <Environment preset="night" />
      
      <Floor />
      <ContactShadows position={[0, 0.05, 0]} opacity={0.6} scale={40} blur={2} far={4} color="#000000" />

      {/* Entry System */}
      <Gate 
        position={[-4, 0, 10]} 
        rotation={[0, Math.PI / 2, 0]} 
        isOpen={out.entry_gate === 'open'} 
        color="#3b82f6" 
      />
      <Text position={[-3.8, 3, 10]} fontSize={0.8} color="#3b82f6" rotation={[0, Math.PI / 2, 0]}>
        ENTRY
      </Text>

      {/* Exit System */}
      <Gate 
        position={[4, 0, -10]} 
        rotation={[0, -Math.PI / 2, 0]} 
        isOpen={out.exit_gate === 'open'} 
        color="#ef4444" 
      />
      <Text position={[3.8, 3, -10]} fontSize={0.8} color="#ef4444" rotation={[0, -Math.PI / 2, 0]}>
        EXIT
      </Text>

      {/* Parking Slots positioned along the lane */}
      <group position={[0, 0, -8]}>
        {[...Array(maxSlots)].map((_, i) => (
          <ParkingSlot 
            key={i} 
            index={i} 
            position={[-8 + i * 4, 0, -3]} 
            isOccupied={i < occupiedCount} 
          />
        ))}
      </group>

      <OrbitControls 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 2.1} 
        minDistance={10} 
        maxDistance={40} 
        target={[0, 0, -2]}
      />
    </>
  );
};

export default function SceneComponent({ machineState }) {
  return (
    <Canvas shadows camera={{ position: [0, 18, 24], fov: 45 }}>
      <SimulatorContent machineState={machineState} />
    </Canvas>
  );
}
