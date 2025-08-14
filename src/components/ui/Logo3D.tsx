import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, Text3D, Center } from '@react-three/drei';
import { Suspense } from 'react';

function LogoMesh() {
  return (
    <Float
      speed={4} 
      rotationIntensity={1} 
      floatIntensity={2}
    >
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color="#8AB4FF" 
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </Float>
  );
}

function LogoText() {
  return (
    <Center>
      <Text3D
        font="/fonts/helvetiker_regular.typeface.json"
        size={0.3}
        height={0.1}
        curveSegments={12}
        bevelEnabled
        bevelThickness={0.02}
        bevelSize={0.02}
        bevelOffset={0}
        bevelSegments={5}
      >
        PRD
        <meshStandardMaterial color="#B9F56E" />
      </Text3D>
    </Center>
  );
}

interface Logo3DProps {
  size?: number;
  className?: string;
}

export function Logo3D({ size = 48, className = '' }: Logo3DProps) {
  return (
    <div 
      className={`inline-block ${className}`}
      style={{ width: size, height: size }}
    >
      <Canvas
        camera={{ position: [0, 0, 3], fov: 50 }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <pointLight position={[-10, -10, -10]} intensity={0.3} />
        
        <Suspense fallback={null}>
          <LogoMesh />
        </Suspense>
        
        <OrbitControls 
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={2}
        />
      </Canvas>
    </div>
  );
}

// Fallback SVG version for when 3D fails to load
export function Logo3DFallback({ size = 48, className = '' }: Logo3DProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 48 48" 
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8AB4FF" />
          <stop offset="100%" stopColor="#B9F56E" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge> 
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* Glow effect */}
      <rect 
        x="4" y="6" 
        width="40" height="36" 
        rx="8" 
        fill="url(#logoGradient)" 
        opacity="0.3"
        filter="url(#glow)"
      />
      
      {/* Main cube */}
      <rect 
        x="8" y="10" 
        width="32" height="28" 
        rx="6" 
        fill="url(#logoGradient)"
        stroke="url(#logoGradient)"
        strokeWidth="2"
      />
      
      {/* 3D effect lines */}
      <line x1="8" y1="10" x2="12" y2="6" stroke="url(#logoGradient)" strokeWidth="2" opacity="0.6"/>
      <line x1="40" y1="10" x2="44" y2="6" stroke="url(#logoGradient)" strokeWidth="2" opacity="0.6"/>
      <line x1="8" y1="38" x2="12" y2="34" stroke="url(#logoGradient)" strokeWidth="2" opacity="0.6"/>
      <line x1="40" y1="38" x2="44" y2="34" stroke="url(#logoGradient)" strokeWidth="2" opacity="0.6"/>
      
      {/* PRD text */}
      <text 
        x="24" y="28" 
        textAnchor="middle" 
        fill="white" 
        fontSize="12" 
        fontWeight="bold"
        fontFamily="Inter, sans-serif"
      >
        PRD
      </text>
    </svg>
  );
}
