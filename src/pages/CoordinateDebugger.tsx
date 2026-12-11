import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, Crosshair, Copy, Check, Trash2, Download, Image as ImageIcon, MousePointer2, Code, History, Box, Eraser, Lightbulb } from 'lucide-react';
import LazyImage from "@/components/common/LazyImage";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";
import { Link } from 'react-router-dom';
import { formatFileSize } from '@/lib/utils';
import unifiedBg from "@/assets/xs-tang-prosperity.webp";

interface CoordinatePoint {
    id: string;
    x: number;
    y: number;
    pixelX?: number;
    pixelY?: number;
    timestamp: number;
}

interface ImageInfo {
    width: number;
    height: number;
    name: string;
    size: string;
}

export default function CoordinateDebugger() {
    const [imageUrl, setImageUrl] = useState<string>('');
    const [imageInfo, setImageInfo] = useState<ImageInfo | null>(null);
    const [coordinates, setCoordinates] = useState<CoordinatePoint[]>([]);
    const [currentPoint, setCurrentPoint] = useState<CoordinatePoint | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [showGrid, setShowGrid] = useState(false);
    const [gridSize, setGridSize] = useState(10);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);

    const validateImageFile = (file: File): { valid: boolean; error?: string } => {
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            return { valid: false, error: '文件格式错误：仅支持 PNG、JPG、WebP 格式' };
        }

        const maxSize = 20 * 1024 * 1024; // 20MB
        if (file.size > maxSize) {
            return { valid: false, error: `文件过大：${formatFileSize(file.size)}，最大支持 20MB` };
        }

        return { valid: true };
    };

    const handleFileSelect = useCallback((file: File) => {
        const validation = validateImageFile(file);
        if (!validation.valid) {
            alert(validation.error);
            return;
        }

        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
        }

        const url = URL.createObjectURL(file);
        setImageUrl(url);
        setCoordinates([]);
        setCurrentPoint(null);
        // 获取图片尺寸
        const img = new Image();
        img.onload = () => {
            setImageInfo({
                width: img.width,
                height: img.height,
                name: file.name,
                size: formatFileSize(file.size)
            });
        };
        img.src = url;
    }, [imageUrl]);

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            handleFileSelect(files[0]);
        }
    };

    // 组件卸载时清理资源
    useEffect(() => {
        return () => {
            if (imageUrl) {
                URL.revokeObjectURL(imageUrl);
            }
        };
    }, [imageUrl]);

    const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imageContainerRef.current || !imageInfo) return;

        const rect = imageContainerRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        // 计算像素坐标
        const pixelX = Math.round((x / 100) * imageInfo.width);
        const pixelY = Math.round((y / 100) * imageInfo.height);

        const newPoint: CoordinatePoint = {
            id: Date.now().toString(),
            x: Math.round(x * 100) / 100,
            y: Math.round(y * 100) / 100,
            pixelX,
            pixelY,
            timestamp: Date.now()
        };

        setCurrentPoint(newPoint);
        setCoordinates(prev => [newPoint, ...prev]);
    };

    const deleteCoordinate = (id: string) => {
        setCoordinates(prev => prev.filter(point => point.id !== id));
        if (currentPoint?.id === id) {
            setCurrentPoint(null);
        }
    };

    const clearAllCoordinates = () => {
        setCoordinates([]);
        setCurrentPoint(null);
    };

    // 复制到剪贴板并显示反馈
    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    // 复制单个坐标
    const copyCoordinate = (point: CoordinatePoint) => {
        copyToClipboard(`x: ${point.x}, y: ${point.y}`, point.id);
    };

    const exportToJSON = () => {
        const data = {
            imageInfo,
            coordinates: coordinates.map(({ id, timestamp, ...rest }) => rest),
            exportedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `coordinates-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const generateConfigCode = () => {
        if (coordinates.length === 0) return '';

        const config = coordinates.map(point => ({
            x: point.x,
            y: point.y,
            width: 5,
            height: 5,
            unit: 'percent'
        }));

        return JSON.stringify(config, null, 2);
    };

    // 复制配置代码
    const copyConfigCode = () => {
        copyToClipboard(generateConfigCode(), 'config');
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-tang-white to-tang-ochre/5">
            <section className="relative py-16 px-4 overflow-hidden">
                {/* 固定返回按钮 */}
                <PixelDirectoryStrip />

                {/* 工具导航栏 */}
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                    <div className="bg-tang-white/95 backdrop-blur-md border-2 border-tang-ochre/30 rounded-full shadow-xl px-6 py-3 flex items-center gap-4">
                        <div className="flex items-center gap-1">
                            <Link
                                to="/model-test"
                                className="flex items-center gap-2 px-4 py-2 rounded-full text-tang-black/60 hover:text-tang-ochre hover:bg-tang-ochre/10 transition-all text-sm"
                            >
                                <Box size={16} />
                                <span>乐天观筑</span>
                            </Link>
                            <Link
                                to="/png-to-webp"
                                className="flex items-center gap-2 px-4 py-2 rounded-full text-tang-black/60 hover:text-tang-ochre hover:bg-tang-ochre/10 transition-all text-sm"
                            >
                                <ImageIcon size={16} />
                                <span>丹青化境</span>
                            </Link>
                            <Link
                                to="/coordinate-debugger"
                                className="flex items-center gap-2 px-4 py-2 rounded-full bg-tang-ochre/10 text-tang-ochre font-medium text-sm transition-all"
                            >
                                <Crosshair size={16} />
                                <span>经纬定位</span>
                            </Link>
                            <Link
                                to="/background-remover"
                                className="flex items-center gap-2 px-4 py-2 rounded-full text-tang-black/60 hover:text-tang-ochre hover:bg-tang-ochre/10 transition-all text-sm"
                            >
                                <Eraser size={16} />
                                <span>素影清尘</span>
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="absolute inset-0 opacity-10">
                    <LazyImage
                        src={unifiedBg}
                        alt="唐代长安城盛世景象"
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="container mx-auto relative z-10">
                    <div className="text-center max-w-3xl mx-auto">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <Crosshair className="w-10 h-10 text-tang-ochre" />
                            <h1 className="text-4xl md:text-5xl font-serif font-bold text-tang-red">
                                经纬定位
                            </h1>
                        </div>
                        <p className="text-lg md:text-xl font-sans text-tang-ochre mb-6">
                            经纬天地，定位精准，分毫毕现于指尖
                        </p>
                        <div className="flex items-center justify-center gap-2 text-sm text-tang-black/60">
                            <MousePointer2 size={16} />
                            <span>点击图片即可获取坐标 · 自动生成配置代码</span>
                        </div>
                    </div>
                </div>
            </section>

            <main className="max-w-7xl mx-auto px-6 pb-28 relative z-10">
                <div className="space-y-8">
                    {!imageUrl && (
                        <div
                            className={`bg-tang-white rounded-lg shadow-xl p-12 cursor-pointer relative overflow-hidden min-h-[400px] flex flex-col items-center justify-center border-2 border-tang-ochre/30 will-change-transform ${isDragging ? 'border-tang-red' : ''
                                }`}
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <div
                                className={`absolute inset-0 border-4 border-dashed rounded-lg pointer-events-none ${isDragging ? 'border-tang-red border-solid' : 'border-tang-ochre/30'
                                    }`}
                                style={{
                                    transition: 'border-color 0.2s ease, border-style 0.2s ease',
                                    willChange: 'border-color, border-style'
                                }}
                            />

                            <div
                                className="absolute inset-0 bg-tang-red/5 pointer-events-none"
                                style={{
                                    opacity: isDragging ? 1 : 0,
                                    transition: 'opacity 0.2s ease',
                                    willChange: 'opacity'
                                }}
                            />

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleFileSelect(file);
                                }}
                            />

                            <div
                                className="transition-transform duration-300"
                                style={{
                                    transform: isDragging ? 'scale(1.1) translateY(-8px)' : 'scale(1) translateY(0)',
                                    willChange: 'transform'
                                }}
                            >
                                <Upload className="w-24 h-24 text-tang-ochre mb-6" />
                            </div>

                            <div className="text-center relative z-10">
                                <h2 className="text-2xl font-serif font-semibold text-tang-black mb-3">
                                    呈上画卷，共赏定位之精妙
                                </h2>
                                <p className="text-lg text-tang-black/60 mb-4">
                                    点击此处或拖拽文件
                                </p>
                                <div className="inline-block bg-tang-ochre/10 text-tang-ochre px-4 py-2 rounded-full text-sm font-medium">
                                    支持 PNG、JPG、WebP 格式 · 最大 20MB
                                </div>
                            </div>
                        </div>
                    )}
                    {imageUrl && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between bg-tang-white border border-tang-ochre/30 rounded-lg px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <ImageIcon size={20} className="text-tang-ochre" />
                                    <div>
                                        <p className="text-sm font-medium text-tang-black">{imageInfo?.name}</p>
                                        <p className="text-xs text-tang-black/60">
                                            {imageInfo?.width} × {imageInfo?.height}px · {imageInfo?.size}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        URL.revokeObjectURL(imageUrl);
                                        setImageUrl('');
                                        setImageInfo(null);
                                        setCoordinates([]);
                                        setCurrentPoint(null);
                                    }}
                                    className="text-sm text-tang-red hover:text-tang-red/80 transition-colors"
                                >
                                    更换图片
                                </button>
                            </div>

                            <div
                                ref={imageContainerRef}
                                className="relative border-2 border-tang-ochre/30 rounded-lg overflow-hidden cursor-crosshair bg-tang-white"
                                onClick={handleImageClick}
                            >
                                <img
                                    src={imageUrl}
                                    alt="调试图片"
                                    className="w-full h-auto block select-none"
                                    draggable={false}
                                />

                                {showGrid && (
                                    <div
                                        className="absolute inset-0 pointer-events-none"
                                        style={{
                                            backgroundImage: `
                                                linear-gradient(to right, rgba(212, 165, 116, 0.3) 1px, transparent 1px),
                                                linear-gradient(to bottom, rgba(212, 165, 116, 0.3) 1px, transparent 1px)
                                            `,
                                            backgroundSize: `${gridSize}% ${gridSize}%`
                                        }}
                                    />
                                )}

                                {currentPoint && (
                                    <div
                                        className="absolute w-4 h-4 -ml-2 -mt-2 pointer-events-none"
                                        style={{
                                            left: `${currentPoint.x}%`,
                                            top: `${currentPoint.y}%`
                                        }}
                                    >
                                        <div className="w-full h-full rounded-full bg-tang-red border-2 border-white shadow-lg animate-pulse" />
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-tang-black text-white text-xs px-2 py-1 rounded">
                                            ({currentPoint.x}%, {currentPoint.y}%)
                                        </div>
                                    </div>
                                )}

                                {coordinates.map((point) => (
                                    point.id !== currentPoint?.id && (
                                        <div
                                            key={point.id}
                                            className="absolute w-3 h-3 -ml-1.5 -mt-1.5 pointer-events-none"
                                            style={{
                                                left: `${point.x}%`,
                                                top: `${point.y}%`
                                            }}
                                        >
                                            <div className="w-full h-full rounded-full bg-tang-ochre border-2 border-white shadow" />
                                        </div>
                                    )
                                ))}
                            </div>

                            <div className="flex items-center gap-4 bg-tang-white border border-tang-ochre/30 rounded-lg px-4 py-3">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={showGrid}
                                        onChange={(e) => setShowGrid(e.target.checked)}
                                        className="w-4 h-4 text-tang-red border-tang-ochre rounded focus:ring-tang-ochre"
                                    />
                                    <span className="text-sm text-tang-black">显示网格</span>
                                </label>
                                {showGrid && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-tang-black/60">网格密度:</span>
                                        <input
                                            type="range"
                                            min="5"
                                            max="20"
                                            value={gridSize}
                                            onChange={(e) => setGridSize(Number(e.target.value))}
                                            className="w-32 accent-tang-red"
                                        />
                                        <span className="text-xs text-tang-black/60">{gridSize}%</span>
                                    </div>
                                )}
                            </div>

                            {currentPoint && (
                                <div className="bg-tang-white border-2 border-tang-red rounded-lg p-5 shadow-lg">
                                    <h3 className="text-lg font-serif text-tang-red mb-4 flex items-center gap-2">
                                        <Crosshair size={20} />
                                        当前坐标
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-tang-ochre/10 rounded-lg p-3">
                                                <p className="text-xs text-tang-black/60 mb-1">X 轴（百分比）</p>
                                                <p className="text-2xl font-mono font-bold text-tang-red">{currentPoint.x}%</p>
                                            </div>
                                            <div className="bg-tang-ochre/10 rounded-lg p-3">
                                                <p className="text-xs text-tang-black/60 mb-1">Y 轴（百分比）</p>
                                                <p className="text-2xl font-mono font-bold text-tang-red">{currentPoint.y}%</p>
                                            </div>
                                        </div>
                                        {currentPoint.pixelX !== undefined && currentPoint.pixelY !== undefined && (
                                            <div className="text-xs text-tang-black/60 text-center">
                                                像素坐标: ({currentPoint.pixelX}px, {currentPoint.pixelY}px)
                                            </div>
                                        )}
                                        <button
                                            onClick={() => copyCoordinate(currentPoint)}
                                            className="w-full flex items-center justify-center gap-2 bg-tang-red text-white py-2 rounded-lg hover:bg-tang-red/90 transition-colors"
                                        >
                                            {copiedId === currentPoint.id ? (
                                                <>
                                                    <Check size={16} />
                                                    已复制
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={16} />
                                                    复制坐标
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {coordinates.length > 0 && (
                                <div className="bg-tang-white border border-tang-ochre/30 rounded-lg p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-serif text-tang-black flex items-center gap-2">
                                            <History size={20} className="text-tang-ochre" />
                                            历史记录
                                            <span className="text-sm text-tang-black/50">({coordinates.length})</span>
                                        </h3>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={exportToJSON}
                                                className="text-xs text-tang-ochre hover:text-tang-red transition-colors flex items-center gap-1"
                                                title="导出为JSON"
                                            >
                                                <Download size={14} />
                                                导出
                                            </button>
                                            <button
                                                onClick={clearAllCoordinates}
                                                className="text-xs text-tang-red/70 hover:text-tang-red transition-colors flex items-center gap-1"
                                                title="清空所有"
                                            >
                                                <Trash2 size={14} />
                                                清空
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-2 max-h-64 overflow-y-auto">
                                        {coordinates.map((point, index) => (
                                            <div
                                                key={point.id}
                                                className={`flex items-center justify-between p-3 rounded-lg transition-colors ${currentPoint?.id === point.id
                                                    ? 'bg-tang-red/10 border border-tang-red/30'
                                                    : 'bg-tang-ochre/5 hover:bg-tang-ochre/10'
                                                    }`}
                                            >
                                                <div className="flex-1">
                                                    <p className="text-sm font-mono text-tang-black">
                                                        ({point.x}%, {point.y}%)
                                                    </p>
                                                    <p className="text-xs text-tang-black/50">
                                                        #{coordinates.length - index}
                                                    </p>
                                                </div>
                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() => copyCoordinate(point)}
                                                        className="p-1.5 text-tang-ochre hover:text-tang-red transition-colors"
                                                        title="复制"
                                                    >
                                                        {copiedId === point.id ? (
                                                            <Check size={14} />
                                                        ) : (
                                                            <Copy size={14} />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => deleteCoordinate(point.id)}
                                                        className="p-1.5 text-tang-red/50 hover:text-tang-red transition-colors"
                                                        title="删除"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {coordinates.length > 0 && (
                                <div className="bg-tang-white border border-tang-ochre/30 rounded-lg p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-serif text-tang-black flex items-center gap-2">
                                            <Code size={20} className="text-tang-ochre" />
                                            配置代码
                                        </h3>
                                        <button
                                            onClick={copyConfigCode}
                                            className="text-xs text-tang-ochre hover:text-tang-red transition-colors flex items-center gap-1"
                                        >
                                            {copiedId === 'config' ? (
                                                <>
                                                    <Check size={14} />
                                                    已复制
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={14} />
                                                    复制
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <pre className="bg-tang-black/5 rounded-lg p-3 text-xs font-mono text-tang-black overflow-x-auto">
                                        {generateConfigCode()}
                                    </pre>
                                    <p className="mt-2 flex items-center gap-1.5 text-xs text-tang-black/50">
                                        <Lightbulb className="h-3.5 w-3.5" />
                                        <span>提示: 可根据需要调整 width 和 height 值</span>
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="bg-gradient-to-br from-tang-ochre/10 to-tang-red/5 border border-tang-ochre/30 rounded-lg p-5">
                        <h3 className="text-base font-serif text-tang-red mb-3 flex items-center gap-2">
                            <MousePointer2 size={18} />
                            使用说明
                        </h3>
                        <ul className="space-y-2 text-sm text-tang-black/70">
                            <li className="flex items-start gap-2">
                                <span className="text-tang-red mt-0.5">◆</span>
                                <span>上传图片后，点击任意位置即可获取坐标</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-tang-red mt-0.5">◆</span>
                                <span>坐标以百分比表示，适配不同屏幕尺寸</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-tang-red mt-0.5">◆</span>
                                <span>可开启网格辅助线提高定位精度</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-tang-red mt-0.5">◆</span>
                                <span>支持导出JSON或直接复制配置代码</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </main>
        </div>
    );
}
