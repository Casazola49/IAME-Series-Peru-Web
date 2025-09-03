'use client';

import { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html } from '@react-three/drei';
import { Group } from 'three';
import { KartPart } from '@/lib/types';
import { useIsMobile, useIsTouchDevice } from '@/lib/hooks/useMediaQuery';
import { MobileOptimizer, TouchGestureHandler } from '@/lib/utils/mobile-optimization';

interface Interactive3DKartProps {
  modelUrl: string;
  parts: KartPart[];
  onPartClick: (part: KartPart) => void;
  highlightedPart?: string;
}

interface KartModelProps {
  modelUrl: string;
  parts: KartPart[];
  onPartClick: (part: KartPart) => void;
  highlightedPart?: string;
}

interface PartInfoOverlayProps {
  part: KartPart;
  position: [number, number, number];
  visible: boolean;
}

function PartInfoOverlay({ part, position, visible }: PartInfoOverlayProps) {
  if (!visible) return null;

  return (
    <Html position={position} center>
      <div className="bg-white rounded-lg shadow-lg p-3 max-w-xs border border-gray-200">
        <h4 className="font-semibold text-sm text-gray-900 mb-1">{part.name}</h4>
        <p className="text-xs text-gray-600">{part.description}</p>
      </div>
    </Html>
  );
}

function KartModel({ modelUrl, parts, onPartClick, highlightedPart }: KartModelProps) {
  const groupRef = useRef<Group>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [modelError, setModelError] = useState(false);
  
  let scene;
  try {
    const gltf = useGLTF(modelUrl);
    scene = gltf.scene;
  } catch (error) {
    console.warn('Failed to load 3D model, using fallback');
    setModelError(true);
  }

  // Rotate the kart slowly
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  const handlePartClick = (part: KartPart) => {
    onPartClick(part);
  };

  const handlePartHover = (partId: string | null) => {
    setHoveredPart(partId);
  };

  // Fallback kart model using basic geometries
  const FallbackKart = () => (
    <group>
      {/* Chassis */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[3, 0.2, 1.5]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      
      {/* Wheels */}
      <mesh position={[-1.2, 0, -0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      <mesh position={[1.2, 0, -0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      <mesh position={[-1.2, 0, 0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      <mesh position={[1.2, 0, 0.8]}>
        <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      
      {/* Engine */}
      <mesh position={[0, 0.5, -0.5]}>
        <boxGeometry args={[0.8, 0.6, 0.8]} />
        <meshStandardMaterial color="#E30613" />
      </mesh>
      
      {/* Seat */}
      <mesh position={[0, 0.4, 0.3]}>
        <boxGeometry args={[0.6, 0.3, 0.8]} />
        <meshStandardMaterial color="#0033A0" />
      </mesh>
    </group>
  );

  return (
    <group ref={groupRef}>
      {scene && !modelError ? (
        <primitive object={scene} scale={[2, 2, 2]} />
      ) : (
        <FallbackKart />
      )}
      
      {/* Clickable part areas */}
      {parts.map((part) => (
        <group key={part.id}>
          <mesh
            position={part.position}
            onClick={() => handlePartClick(part)}
            onPointerEnter={() => handlePartHover(part.id)}
            onPointerLeave={() => handlePartHover(null)}
          >
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshBasicMaterial
              color={
                highlightedPart === part.id
                  ? '#E30613' // IAME red
                  : hoveredPart === part.id
                  ? '#0033A0' // IAME blue
                  : 'transparent'
              }
              opacity={0.6}
              transparent
            />
          </mesh>
          
          <PartInfoOverlay
            part={part}
            position={part.position}
            visible={hoveredPart === part.id}
          />
        </group>
      ))}
    </group>
  );
}

function LoadingFallback() {
  return (
    <Html center>
      <div className="flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Cargando modelo 3D...</span>
      </div>
    </Html>
  );
}

export default function Interactive3DKart({
  modelUrl,
  parts,
  onPartClick,
  highlightedPart
}: Interactive3DKartProps) {
  const isMobile = useIsMobile();
  const isTouch = useIsTouchDevice();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [config3D, setConfig3D] = useState(MobileOptimizer.get3DConfig());
  const [gestureHandler, setGestureHandler] = useState<TouchGestureHandler | null>(null);

  useEffect(() => {
    setConfig3D(MobileOptimizer.get3DConfig());
  }, []);

  // Setup touch gestures for mobile
  useEffect(() => {
    if (isTouch && canvasRef.current) {
      const handler = new TouchGestureHandler(canvasRef.current);
      setGestureHandler(handler);

      // Handle custom swipe events for mobile navigation
      const handleSwipe = (e: CustomEvent) => {
        const { direction } = e.detail;
        // You can add custom swipe handling here
        console.log('Swipe detected:', direction);
      };

      canvasRef.current.addEventListener('swipe', handleSwipe as EventListener);

      return () => {
        handler.destroy();
        if (canvasRef.current) {
          canvasRef.current.removeEventListener('swipe', handleSwipe as EventListener);
        }
      };
    }
  }, [isTouch]);

  // Mobile-optimized camera settings
  const getCameraSettings = () => {
    if (isMobile) {
      return {
        position: [4, 4, 4] as [number, number, number],
        fov: 60 // Wider FOV for mobile
      };
    }
    return {
      position: [5, 5, 5] as [number, number, number],
      fov: 50
    };
  };

  // Mobile-optimized controls
  const getControlsSettings = () => {
    if (isMobile) {
      return {
        enablePan: true,
        enableZoom: true,
        enableRotate: true,
        minDistance: 2,
        maxDistance: 12,
        autoRotate: false,
        enableDamping: true,
        dampingFactor: 0.05,
        rotateSpeed: 0.8,
        zoomSpeed: 0.8,
        panSpeed: 0.8,
        // Touch-specific settings
        touches: {
          ONE: 2, // ROTATE
          TWO: 1  // DOLLY_PAN
        }
      };
    }
    return {
      enablePan: true,
      enableZoom: true,
      enableRotate: true,
      minDistance: 3,
      maxDistance: 15,
      autoRotate: false,
      enableDamping: true,
      dampingFactor: 0.05
    };
  };

  const cameraSettings = getCameraSettings();
  const controlsSettings = getControlsSettings();

  return (
    <div 
      ref={canvasRef}
      className={`w-full bg-gray-50 rounded-lg overflow-hidden ${
        isMobile ? 'h-64 sm:h-80' : 'h-96'
      }`}
    >
      {/* Mobile instructions overlay */}
      {isMobile && (
        <div className="absolute top-2 left-2 z-10 bg-black bg-opacity-75 text-white text-xs p-2 rounded">
          <div>Toca y arrastra: Rotar</div>
          <div>Pellizca: Zoom</div>
          <div>Dos dedos: Mover</div>
        </div>
      )}

      <Canvas
        camera={{ 
          position: cameraSettings.position, 
          fov: cameraSettings.fov 
        }}
        style={{ background: 'linear-gradient(to bottom, #f8fafc, #e2e8f0)' }}
        gl={{
          antialias: config3D.antialias,
          alpha: false,
          powerPreference: isMobile ? 'low-power' : 'high-performance'
        }}
        dpr={config3D.pixelRatio}
        performance={{
          min: isMobile ? 0.2 : 0.5,
          max: 1,
          debounce: 200
        }}
      >
        <ambientLight intensity={isMobile ? 0.8 : 0.6} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={isMobile ? 0.8 : 1}
          castShadow={config3D.shadows}
        />
        {!isMobile && <pointLight position={[-10, -10, -5]} intensity={0.5} />}
        
        <Suspense fallback={<LoadingFallback />}>
          <KartModel
            modelUrl={modelUrl}
            parts={parts}
            onPartClick={onPartClick}
            highlightedPart={highlightedPart}
          />
        </Suspense>
        
        <OrbitControls {...controlsSettings} />
      </Canvas>

      {/* Mobile-specific part selection UI */}
      {isMobile && parts.length > 0 && (
        <div className="absolute bottom-2 left-2 right-2 z-10">
          <div className="bg-white bg-opacity-90 rounded-lg p-2">
            <div className="text-xs text-gray-600 mb-1">Partes disponibles:</div>
            <div className="flex flex-wrap gap-1">
              {parts.map((part) => (
                <button
                  key={part.id}
                  onClick={() => onPartClick(part)}
                  className={`px-2 py-1 text-xs rounded ${
                    highlightedPart === part.id
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-blue-200'
                  }`}
                >
                  {part.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Preload the GLTF model (only in browser environment)
if (typeof window !== 'undefined') {
  useGLTF.preload('/models/karts/default-kart.glb');
}