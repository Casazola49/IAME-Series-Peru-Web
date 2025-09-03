'use client';

import { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Environment, Grid, Text, Html } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';
import { useIsMobile, useIsTouchDevice } from '@/lib/hooks/useMediaQuery';
import { MobileOptimizer, TouchGestureHandler } from '@/lib/utils/mobile-optimization';

interface Track3DViewerProps {
  modelUrl: string;
  trackName: string;
}

// Track Model Component
function TrackModel({ url }: { url: string }) {
  const gltf = useLoader(GLTFLoader, url);
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle rotation animation
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  return (
    <group ref={meshRef}>
      <primitive object={gltf.scene} scale={[1, 1, 1]} />
    </group>
  );
}

// Loading Component
function LoadingSpinner() {
  return (
    <Html center>
      <div className="flex flex-col items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-sm text-gray-600">Cargando modelo 3D...</p>
      </div>
    </Html>
  );
}

// Error Fallback Component
function ErrorFallback({ error }: { error: Error }) {
  return (
    <Html center>
      <div className="text-center p-4">
        <div className="text-red-600 mb-2">
          <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <p className="text-sm text-gray-600">Error cargando modelo 3D</p>
        <p className="text-xs text-gray-500 mt-1">{error.message}</p>
      </div>
    </Html>
  );
}

// Scene Component
function Scene({ modelUrl, trackName }: { modelUrl: string; trackName: string }) {
  const [error, setError] = useState<Error | null>(null);

  if (error) {
    return <ErrorFallback error={error} />;
  }

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, -10, -5]} intensity={0.5} />

      {/* Environment */}
      <Environment preset="sunset" />
      
      {/* Grid */}
      <Grid
        args={[50, 50]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#6b7280"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#374151"
        fadeDistance={25}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid={true}
      />

      {/* Track Model */}
      <Suspense fallback={<LoadingSpinner />}>
        <TrackModel url={modelUrl} />
      </Suspense>

      {/* Track Name Label */}
      <Text
        position={[0, 5, 0]}
        fontSize={1}
        color="#1f2937"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter-bold.woff"
      >
        {trackName}
      </Text>

      {/* Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={50}
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 2}
        autoRotate={false}
        autoRotateSpeed={0.5}
      />
    </>
  );
}

export default function Track3DViewer({ modelUrl, trackName }: Track3DViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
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

      return () => {
        handler.destroy();
      };
    }
  }, [isTouch]);

  // Mobile-optimized camera settings
  const getCameraSettings = () => {
    if (isMobile) {
      return {
        position: [12, 8, 12] as [number, number, number],
        fov: 65 // Wider FOV for mobile
      };
    }
    return {
      position: [15, 10, 15] as [number, number, number],
      fov: 50
    };
  };

  // Fallback for when 3D is not supported or model fails to load
  if (hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="text-center p-4 sm:p-8">
          <div className="text-gray-400 mb-4">
            <svg className={`mx-auto ${isMobile ? 'w-12 h-12' : 'w-16 h-16'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className={`font-medium text-gray-900 mb-2 ${isMobile ? 'text-base' : 'text-lg'}`}>
            Modelo 3D no disponible
          </h3>
          <p className={`text-gray-600 ${isMobile ? 'text-sm' : 'text-base'}`}>
            El modelo 3D de esta pista no se pudo cargar. Intenta recargar la página o verifica tu conexión.
          </p>
        </div>
      </div>
    );
  }

  const cameraSettings = getCameraSettings();

  return (
    <div ref={canvasRef} className="w-full h-full relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className={`mt-2 text-gray-600 ${isMobile ? 'text-xs' : 'text-sm'}`}>
              Cargando visualización 3D...
            </p>
          </div>
        </div>
      )}
      
      <Canvas
        camera={{ 
          position: cameraSettings.position, 
          fov: cameraSettings.fov 
        }}
        shadows={config3D.shadows}
        onCreated={() => setIsLoading(false)}
        onError={() => {
          setHasError(true);
          setIsLoading(false);
        }}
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
        <Scene modelUrl={modelUrl} trackName={trackName} />
      </Canvas>

      {/* Controls Info - Mobile optimized */}
      <div className={`absolute bottom-2 left-2 bg-black bg-opacity-75 text-white rounded ${
        isMobile ? 'text-xs p-2' : 'text-xs p-2'
      }`}>
        {isTouch ? (
          <>
            <div>Toca y arrastra: Rotar</div>
            <div>Pellizca: Zoom</div>
            <div>Dos dedos: Mover</div>
          </>
        ) : (
          <>
            <div>Click y arrastra: Rotar</div>
            <div>Scroll: Zoom</div>
            <div>Click derecho: Mover</div>
          </>
        )}
      </div>

      {/* Mobile-specific preset views */}
      {isMobile && (
        <div className="absolute top-2 right-2 z-10">
          <div className="bg-white bg-opacity-90 rounded-lg p-2">
            <div className="text-xs text-gray-600 mb-1">Vistas:</div>
            <div className="flex flex-col gap-1">
              <button className="px-2 py-1 text-xs bg-blue-500 text-white rounded">
                Aérea
              </button>
              <button className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded">
                Lateral
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}