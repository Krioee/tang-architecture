import { useEffect, useState } from 'react';
import FlyingCrane from '@/assets/FlyingCrane.png';
import FlyingCrane1 from '@/assets/FlyingCrane1.png';
import Cloud1 from '@/assets/cloud1.webp';
import Cloud2 from '@/assets/cloud2.webp';

interface CloudConfig {
    src: string;
    initialX: number;
    initialY: number;
    scale: number;
    opacity: number;
    floatDuration: number;
    mouseFollowFactor: number;
    zIndex: number;
}

interface CraneConfig {
    imageSrc: string;
    initialX: number;
    initialY: number;
    scale: number;
    opacity: number;
    wingFlapDuration: number;
    floatDuration: number;
    mouseFollowFactor: number;
    zIndex: number;
}

const CLOUDS: CloudConfig[] = [
    {
        src: Cloud1,
        initialX: 7,
        initialY: 18,
        scale: 0.3,
        opacity: 0.3,
        floatDuration: 9,
        mouseFollowFactor: 0.02,
        zIndex: 8,
    },
    {
        src: Cloud2,
        initialX: 18,
        initialY: 18,
        scale: 0.3,
        opacity: 0.42,
        floatDuration: 8,
        mouseFollowFactor: 0.035,
        zIndex: 11,
    },
];

const CRANES: CraneConfig[] = [
    {
        imageSrc: FlyingCrane,
        initialX: 70,
        initialY: 18,
        scale: 0.7,
        opacity: 0.65,
        wingFlapDuration: 4,
        floatDuration: 5,
        mouseFollowFactor: 0.09,
        zIndex: 25,
    },
    {
        imageSrc: FlyingCrane1,
        initialX: 88,
        initialY: 22,
        scale: 0.2,
        opacity: 0.7,
        wingFlapDuration: 3.5,
        floatDuration: 6,
        mouseFollowFactor: 0.07,
        zIndex: 20,
    },
];

export default function HomeDecorations() {
    const [mouseOffset, setMouseOffset] = useState(0);
    const [windowWidth, setWindowWidth] = useState(
        typeof window !== 'undefined' ? window.innerWidth : 1920,
    );

    useEffect(() => {
        const handleResize = () => {
            setWindowWidth(window.innerWidth);
            setMouseOffset(0);
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (isTouchDevice) return;

        let animationFrame = 0;
        const handleMouseMove = (event: MouseEvent) => {
            cancelAnimationFrame(animationFrame);
            animationFrame = requestAnimationFrame(() => {
                setMouseOffset(event.clientX - window.innerWidth / 2);
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(animationFrame);
        };
    }, []);

    const mobileScaleFactor = windowWidth < 768 ? 0.6 : 1;

    return (
        <div
            className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
            aria-hidden="true"
        >
            {CLOUDS.map((cloud, index) => (
                <div
                    key={`cloud-${index}`}
                    className="absolute"
                    style={{
                        left: `${cloud.initialX}%`,
                        top: `${cloud.initialY}%`,
                        transform: `translate(-50%, -50%) translateX(${mouseOffset * cloud.mouseFollowFactor}px)`,
                        zIndex: cloud.zIndex,
                    }}
                >
                    <div
                        style={{
                            '--cloud-scale': cloud.scale * mobileScaleFactor,
                            opacity: cloud.opacity,
                            animation: `homeCloudFloat ${cloud.floatDuration}s ease-in-out infinite`,
                            willChange: 'transform, opacity',
                        } as React.CSSProperties}
                    >
                        <img
                            src={cloud.src}
                            alt=""
                            className="h-auto w-auto"
                            style={{ filter: 'brightness(1.05)' }}
                        />
                    </div>
                </div>
            ))}

            {CRANES.map((crane, index) => (
                <div
                    key={`crane-${index}`}
                    className="absolute"
                    style={{
                        right: `${100 - crane.initialX}%`,
                        top: `${crane.initialY}%`,
                        transform: `translate(50%, -50%) translateX(${mouseOffset * crane.mouseFollowFactor}px)`,
                        zIndex: crane.zIndex,
                    }}
                >
                    <div
                        style={{
                            '--crane-scale': crane.scale * mobileScaleFactor,
                            opacity: crane.opacity,
                            animation: `homeCraneFloat ${crane.floatDuration}s ease-in-out infinite`,
                            willChange: 'transform, opacity',
                        } as React.CSSProperties}
                    >
                        <div
                            style={{
                                animation: `homeCraneFlap ${crane.wingFlapDuration}s ease-in-out infinite`,
                                willChange: 'transform',
                            }}
                        >
                            <img
                                src={crane.imageSrc}
                                alt=""
                                className="h-auto w-auto"
                                style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.1))' }}
                            />
                        </div>
                    </div>
                </div>
            ))}

            <style>{`
                @keyframes homeCloudFloat {
                    0%, 100% { transform: translateY(0) scale(var(--cloud-scale, 1)); }
                    50% { transform: translateY(-15px) scale(var(--cloud-scale, 1)); }
                }
                @keyframes homeCraneFloat {
                    0%, 100% { transform: translateY(0) scale(var(--crane-scale, 1)); }
                    50% { transform: translateY(-8px) scale(var(--crane-scale, 1)); }
                }
                @keyframes homeCraneFlap {
                    0%, 100% { transform: rotate(-2deg); }
                    50% { transform: rotate(2deg); }
                }
            `}</style>
        </div>
    );
}
