import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, ContactShadows, Center } from '@react-three/drei';
import React, { Suspense, useState, useEffect, useRef, ErrorInfo, useCallback } from 'react';
import { MousePointer2, RefreshCw } from 'lucide-react';
import * as THREE from 'three';

// 错误边界组件
class ModelErrorBoundary extends React.Component<
    { children: React.ReactNode; onError?: (error: Error) => void },
    { hasError: boolean; error: Error | null }
> {
    constructor(props: { children: React.ReactNode; onError?: (error: Error) => void }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        this.props.onError?.(error);
    }

    render() {
        if (this.state.hasError) return null;
        return this.props.children;
    }
}

interface ModelProps {
    modelPath: string;
    scale?: number;
    onReady: (stats: ModelStats) => void;
}

// GLB模型组件
function Model({ modelPath, scale = 1, onReady }: ModelProps) {
    const groupRef = useRef<THREE.Group>(null);
    const hasReportedReady = useRef(false);

    const result = useGLTF(modelPath, true);
    const { scene } = result;

    useEffect(() => {
        const box = new THREE.Box3().setFromObject(scene);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        // 遍历场景中的所有对象
        let meshCount = 0;
        let totalVertices = 0;
        let totalFaces = 0;
        const materialsSet = new Set<string>();

        scene.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                meshCount++;
                const mesh = child;
                totalVertices += mesh.geometry.attributes.position?.count || 0;
                if (mesh.geometry.index) {
                    totalFaces += mesh.geometry.index.count / 3;
                } else {
                    totalFaces += mesh.geometry.attributes.position.count / 3;
                }

                if (mesh.material) {
                    if (Array.isArray(mesh.material)) {
                        mesh.material.forEach(m => materialsSet.add(m.uuid));
                    } else {
                        materialsSet.add(mesh.material.uuid);
                    }
                }
            }
        });

        if (hasReportedReady.current) return;
        hasReportedReady.current = true;
        onReady({
            vertices: totalVertices,
            faces: Math.floor(totalFaces),
            materials: materialsSet.size,
            animations: 0 // 后续扩展
        });
    }, [scene, onReady]);

    useEffect(() => () => {
        scene.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return;
            child.geometry?.dispose();
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            materials.forEach((material) => {
                Object.values(material).forEach((value) => {
                    if (value instanceof THREE.Texture) value.dispose();
                });
                material.dispose();
            });
        });
        useGLTF.clear(modelPath);
    }, [modelPath, scene]);

    return (
        <group ref={groupRef}>
            {/* 使用Center组件居中 */}
            <Center>
                <primitive
                    object={scene}
                    scale={scale}
                />
            </Center>
        </group>
    );
}

interface ModelStats {
    vertices: number;
    faces: number;
    materials: number;
    animations: number;
}

interface ModelViewerProps {
    modelPath: string;
    height?: string;
    backgroundColor?: string;
    scale?: number;
    autoRotate?: boolean;
    showGrid?: boolean;
    lightIntensity?: number;
    onModelLoaded?: (stats: ModelStats) => void;
}

// 3D模型查看器组件
export default function ModelViewer({
    modelPath,
    height = '400px',
    backgroundColor = '#f8f4e9',
    scale = 1.5,
    autoRotate = false,
    showGrid = true,
    lightIntensity = 1.0,
    onModelLoaded
}: ModelViewerProps) {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [isTimeout, setIsTimeout] = useState(false);
    const [loadKey, setLoadKey] = useState(0);

    useEffect(() => {
        setIsLoading(true);
        setHasError(false);
        setIsTimeout(false);
    }, [modelPath, loadKey]);

    useEffect(() => {
        if (!isLoading || hasError) return;

        const timeoutId = window.setTimeout(() => setIsTimeout(true), 15000);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [hasError, isLoading, modelPath, loadKey]);

    const handleModelLoaded = useCallback((stats: ModelStats) => {
        setIsLoading(false);
        setIsTimeout(false);
        onModelLoaded?.(stats);
    }, [onModelLoaded]);

    const handleError = useCallback(() => {
        setHasError(true);
        setIsLoading(false);
        setIsTimeout(false);
    }, []);

    const retry = () => {
        useGLTF.clear(modelPath);
        setLoadKey((value) => value + 1);
    };

    return (
        <div
            className="w-full rounded-lg overflow-hidden relative"
            style={{
                height,
                backgroundColor,
            }}
        >
            {/* 加载状态 */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-tang-red mx-auto mb-2"></div>
                        <p className="text-sm text-gray-600">正在加载3D模型...</p>
                    </div>
                </div>
            )}

            {/* 错误状态 */}
            {hasError && (
                <div className="absolute inset-0 flex items-center justify-center bg-red-50 z-10">
                    <div className="text-center p-4">
                        <p className="text-red-600 font-semibold mb-2">模型加载失败</p>
                        <p className="text-xs text-gray-600">模型资源未能正确解析，可重新加载。</p>
                        <button type="button" onClick={retry} className="mt-4 inline-flex items-center gap-2 rounded bg-tang-red px-4 py-2 text-sm text-white">
                            <RefreshCw className="h-4 w-4" />
                            重新加载
                        </button>
                    </div>
                </div>
            )}

            {/* 超时状态 */}
            {isLoading && isTimeout && !hasError && (
                <div className="absolute inset-0 flex items-center justify-center bg-yellow-50 z-10">
                    <div className="text-center p-4">
                        <p className="text-yellow-700 font-semibold mb-2">模型加载时间较长</p>
                        <p className="text-xs text-gray-600">可以继续等待，或重新加载当前模型。</p>
                        <button type="button" onClick={retry} className="mt-4 inline-flex items-center gap-2 rounded bg-tang-ochre px-4 py-2 text-sm text-white">
                            <RefreshCw className="h-4 w-4" />
                            重新加载
                        </button>
                    </div>
                </div>
            )}

            <ModelErrorBoundary key={`${modelPath}-${loadKey}`} onError={handleError}>
            <Canvas
                camera={{
                    position: [0, 2, 5],
                    fov: 50,
                    near: 0.1,
                    far: 1000,
                }}
                shadows
                dpr={[1, 2]}
            >
                {/* 环境光照 */}
                <ambientLight intensity={0.7 * lightIntensity} />
                <directionalLight
                    position={[10, 10, 5]}
                    intensity={1.2 * lightIntensity}
                    castShadow
                />
                <directionalLight
                    position={[-10, 10, -5]}
                    intensity={0.8 * lightIntensity}
                />
                <pointLight position={[0, 5, 0]} intensity={0.5 * lightIntensity} />

                {/* 本地环境光 */}
                <hemisphereLight
                    args={['#ffffff', '#f0f0f0', 0.6]}
                />

                {/* 3D模型 */}
                <Suspense fallback={null}>
                    <Model
                        key={`${modelPath}-${loadKey}`}
                        modelPath={modelPath}
                        scale={scale}
                        onReady={handleModelLoaded}
                    />
                </Suspense>

                {/* 接触阴影 */}
                <ContactShadows
                    position={[0, -2, 0]}
                    opacity={0.4}
                    scale={10}
                    blur={2}
                    far={4}
                />

                {/* 辅助网格 */}
                {showGrid && (
                    <gridHelper args={[10, 10, '#cccccc', '#e0e0e0']} position={[0, -2, 0]} />
                )}

                {/* 轨道控制 */}
                <OrbitControls
                    enablePan={true}
                    enableZoom={true}
                    enableRotate={true}
                    minDistance={1}
                    maxDistance={20}
                    autoRotate={autoRotate}
                    autoRotateSpeed={1}
                    target={[0, 0, 0]}
                />
            </Canvas>
            </ModelErrorBoundary>

            {/* 操作提示 */}
            <div className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5 rounded bg-black/50 px-3 py-1 text-xs text-white backdrop-blur-sm">
                <MousePointer2 className="h-3.5 w-3.5" />
                <span>左键旋转 | 右键平移 | 滚轮缩放</span>
            </div>
        </div>
    );
}
