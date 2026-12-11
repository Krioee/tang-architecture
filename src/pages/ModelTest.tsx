import { useState, useRef, useCallback } from 'react';
import { Upload, FileBox, CheckCircle, XCircle, AlertCircle, RotateCw, ZoomIn, ZoomOut, RefreshCw, Download, Eye, Code, Box, Image as ImageIcon, Crosshair, Eraser } from 'lucide-react';
import ModelViewer from "@/components/three-d/ModelViewer";
import LazyImage from "@/components/common/LazyImage";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";
import { Link } from 'react-router-dom';
import { formatFileSize } from '@/lib/utils';
import unifiedBg from "@/assets/xs-tang-prosperity.webp";

interface ModelStats {
    vertices: number;
    faces: number;
    materials: number;
    animations: number;
    fileSize?: string;
    fileName?: string;
}

interface ParseResult {
    success: boolean;
    message: string;
    stats?: ModelStats;
    error?: string;
}

export default function ModelTest() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [modelUrl, setModelUrl] = useState<string>('');
    const [parseResult, setParseResult] = useState<ParseResult | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [scale, setScale] = useState(1.5);
    const [autoRotate, setAutoRotate] = useState(false);
    const [showGrid, setShowGrid] = useState(true);
    const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
    const [showPreview, setShowPreview] = useState(false);
    const [isPreviewDragging, setIsPreviewDragging] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const viewerRef = useRef<HTMLDivElement>(null);
    const previewSectionRef = useRef<HTMLDivElement>(null);

    // 验证GLB文件
    const validateGLBFile = (file: File): { valid: boolean; error?: string } => {
        if (!file.name.toLowerCase().endsWith('.glb')) {
            return { valid: false, error: '文件格式错误：仅支持 .glb 文件' };
        }

        const maxSize = 100 * 1024 * 1024;
        if (file.size > maxSize) {
            return { valid: false, error: `文件过大：${formatFileSize(file.size)}，最大支持 100MB` };
        }

        return { valid: true };
    };

    // 处理文件选择
    const handleFileSelect = useCallback((file: File) => {
        const validation = validateGLBFile(file);
        if (!validation.valid) {
            setParseResult({
                success: false,
                message: validation.error || '文件验证失败',
                error: validation.error
            });
            return;
        }

        if (modelUrl) {
            URL.revokeObjectURL(modelUrl);
        }

        const url = URL.createObjectURL(file);
        setSelectedFile(file);
        setModelUrl(url);
        setParseResult(null);

        if (!showPreview) {
            setShowPreview(true);
            setTimeout(() => {
                previewSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 100);
        }
    }, [modelUrl, showPreview]);

    // 使用 useRef 避免频繁重渲染
    const isDraggingRef = useRef(false);
    const isPreviewDraggingRef = useRef(false);

    // 处理拖拽事件 - 上传区域
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        if (!isDraggingRef.current) {
            isDraggingRef.current = true;
            setIsDragging(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        if (isDraggingRef.current) {
            isDraggingRef.current = false;
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        if (isDraggingRef.current) {
            isDraggingRef.current = false;
            setIsDragging(false);
        }
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    };

    // 预览区拖拽事件 - 优化版本
    const handlePreviewDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isPreviewDraggingRef.current) {
            isPreviewDraggingRef.current = true;
            setIsPreviewDragging(true);
        }
    };

    const handlePreviewDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPreviewDraggingRef.current) {
            isPreviewDraggingRef.current = false;
            setIsPreviewDragging(false);
        }
    };

    const handlePreviewDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPreviewDraggingRef.current) {
            isPreviewDraggingRef.current = false;
            setIsPreviewDragging(false);
        }
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    };

    // 处理文件输入
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFileSelect(files[0]);
        }
    };

    // 模型加载完成回调
    const handleModelLoaded = (stats: ModelStats) => {
        setParseResult({
            success: true,
            message: 'GLB 文件解析成功',
            stats: {
                ...stats,
                fileSize: selectedFile ? formatFileSize(selectedFile.size) : undefined,
                fileName: selectedFile?.name
            }
        });
    };

    // 重置测试
    const handleReset = () => {
        if (modelUrl) {
            URL.revokeObjectURL(modelUrl);
        }
        setSelectedFile(null);
        setModelUrl('');
        setParseResult(null);
        setScale(1.5);
        setAutoRotate(false);
        setShowGrid(true);
        setShowPreview(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // 下载当前模型
    const handleDownload = () => {
        if (modelUrl && selectedFile) {
            const link = document.createElement('a');
            link.href = modelUrl;
            link.download = selectedFile.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="min-h-screen bg-tang-white">
            
            <div className="fixed inset-0 z-0">
                <LazyImage
                    src={unifiedBg}
                    alt="唐代长安城盛世景象"
                    className="w-full h-full object-cover"
                    placeholderColor="#F8F4E9"
                />
                {/* 半透明遮罩层，确保前景内容可读性 */}
                <div className="absolute inset-0 bg-tang-white/80" />
            </div>

            {/* 装饰性渐变背景层 */}
            <div className="fixed inset-0 pointer-events-none z-[1]">
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(232, 156, 76, 0.2) 0%, transparent 70%)'
                    }}
                />
                <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-tang-ochre/10 to-transparent" />
            </div>

            {/* 固定返回按钮 */}
            <PixelDirectoryStrip />

            {/* 工具导航栏 */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                <div className="bg-tang-white/95 backdrop-blur-md border-2 border-tang-ochre/30 rounded-full shadow-xl px-6 py-3 flex items-center gap-4">
                    <div className="flex items-center gap-1">
                        <Link
                            to="/model-test"
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-tang-ochre/10 text-tang-ochre font-medium text-sm transition-all"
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
                            className="flex items-center gap-2 px-4 py-2 rounded-full text-tang-black/60 hover:text-tang-ochre hover:bg-tang-ochre/10 transition-all text-sm"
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

            {/* 页面标题 */}
            <div className="relative px-6 py-10 text-center z-10">
                <div className="flex items-center justify-center gap-3 mb-2">
                    <Box className="w-10 h-10 text-tang-ochre" />
                    <h1 className="text-4xl font-serif font-bold text-tang-red">
                        乐天观筑
                    </h1>
                </div>
                <p className="text-lg font-sans text-tang-ochre mb-4">
                    观其形制，察其精微，三维模型跃然屏上
                </p>
                <div className="flex flex-col items-center gap-1 text-sm text-tang-black/60">
                    <span>支持 .glb 格式 · 实时解析模型数据</span>
                    <span>拖拽文件至下方虚线框即可开始</span>
                </div>
            </div>

            {/* 主内容区 */}
            <main className="max-w-7xl mx-auto px-6 pb-28 relative z-10">
                <div className="space-y-8">

                    
                    <div
                        className="bg-tang-white rounded-lg shadow-xl p-12 cursor-pointer relative overflow-hidden min-h-[400px] flex flex-col items-center justify-center border-2 border-tang-ochre/30 will-change-transform"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        {/* 虚线边框 -  使用 opacity 而非条件渲染 */}
                        <div
                            className={`absolute inset-0 border-4 border-dashed rounded-lg pointer-events-none ${isDragging ? 'border-tang-red border-solid' : 'border-tang-ochre/30'
                                }`}
                            style={{
                                transition: 'border-color 0.2s ease, border-style 0.2s ease',
                                willChange: 'border-color, border-style'
                            }}
                        />

                        {/* 拖拽高亮背景 -  使用 opacity 过渡 */}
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
                            accept=".glb"
                            onChange={handleInputChange}
                            className="hidden"
                        />

                        {/* 上传图标 -  使用 transform 触发 GPU 加速 */}
                        <div
                            className="transition-transform duration-300"
                            style={{
                                transform: isDragging ? 'scale(1.1) translateY(-8px)' : 'scale(1) translateY(0)',
                                willChange: 'transform'
                            }}
                        >
                            <Upload className="w-24 h-24 text-tang-ochre mb-6" />
                        </div>

                        {/* 上传文字 */}
                        <div className="text-center relative z-10">
                            <h2 className="text-2xl font-serif font-semibold text-tang-black mb-3">
                                呈上模型，共赏建筑之精妙
                            </h2>
                            <p className="text-lg text-tang-black/60 mb-4">
                                点击此处或拖拽文件
                            </p>
                            <div className="inline-block bg-tang-ochre/10 text-tang-ochre px-4 py-2 rounded-full text-sm font-medium">
                                支持 .glb 格式 · 最大100MB
                            </div>
                        </div>

                        {/* 已选文件信息 */}
                        {selectedFile && (
                            <div className="mt-8 p-4 bg-tang-ochre/5 border-2 border-tang-ochre/30 rounded-lg w-full max-w-md relative z-10">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-tang-black truncate">
                                            {selectedFile.name}
                                        </p>
                                        <p className="text-xs text-tang-black/60 mt-1">
                                            {formatFileSize(selectedFile.size)}
                                        </p>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleReset();
                                        }}
                                        className="ml-3 text-tang-red hover:text-tang-red/80 p-1"
                                        title="清除文件"
                                    >
                                        <XCircle className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    
                    {showPreview && (
                        <div
                            ref={previewSectionRef}
                            className="transition-all duration-500 ease-out opacity-100 transform translate-y-0"
                        >
                            <div className="bg-tang-white rounded-lg shadow-xl overflow-hidden border-2 border-tang-ochre/20">
                                {/* 工具栏 */}
                                <div className="border-b border-tang-ochre/20 px-6 py-4 flex items-center justify-between bg-gradient-to-r from-tang-ochre/5 to-transparent">
                                    <div className="flex items-center gap-3">
                                        <Box className="w-5 h-5 text-tang-ochre" />
                                        <h2 className="text-lg font-serif font-semibold text-tang-black">3D预览</h2>
                                        {selectedFile && (
                                            <span className="text-sm text-tang-black/60 bg-tang-ochre/10 px-3 py-1 rounded-full">
                                                {selectedFile.name}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {/* 视图模式切换 */}
                                        <button
                                            onClick={() => setViewMode('preview')}
                                            className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 transition-colors ${viewMode === 'preview'
                                                ? 'bg-tang-ochre/20 text-tang-ochre'
                                                : 'text-tang-black/60 hover:bg-tang-ochre/10'
                                                }`}
                                        >
                                            <Eye className="w-4 h-4" />
                                            预览
                                        </button>
                                        <button
                                            onClick={() => setViewMode('code')}
                                            className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 transition-colors ${viewMode === 'code'
                                                ? 'bg-tang-ochre/20 text-tang-ochre'
                                                : 'text-tang-black/60 hover:bg-tang-ochre/10'
                                                }`}
                                        >
                                            <Code className="w-4 h-4" />
                                            代码
                                        </button>

                                        {modelUrl && viewMode === 'preview' && (
                                            <>
                                                <div className="w-px h-6 bg-tang-ochre/30 mx-2" />
                                                <button
                                                    onClick={() => setScale(prev => Math.min(prev + 0.3, 5))}
                                                    className="p-2 text-tang-black/60 hover:bg-tang-ochre/10 rounded-lg transition-colors"
                                                    title="放大"
                                                >
                                                    <ZoomIn className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setScale(prev => Math.max(prev - 0.3, 0.3))}
                                                    className="p-2 text-tang-black/60 hover:bg-tang-ochre/10 rounded-lg transition-colors"
                                                    title="缩小"
                                                >
                                                    <ZoomOut className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setAutoRotate(!autoRotate)}
                                                    className={`p-2 rounded-lg transition-colors ${autoRotate ? 'text-tang-ochre bg-tang-ochre/10' : 'text-tang-black/60 hover:bg-tang-ochre/10'
                                                        }`}
                                                    title="自动旋转"
                                                >
                                                    <RotateCw className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`} />
                                                </button>
                                                <button
                                                    onClick={() => setShowGrid(!showGrid)}
                                                    className={`p-2 rounded-lg transition-colors ${showGrid ? 'text-tang-ochre bg-tang-ochre/10' : 'text-tang-black/60 hover:bg-tang-ochre/10'
                                                        }`}
                                                    title="显示网格"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                                    </svg>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* 查看器内容 */}
                                <div className="p-6">
                                    {viewMode === 'preview' ? (
                                        <div
                                            onDragOver={handlePreviewDragOver}
                                            onDragLeave={handlePreviewDragLeave}
                                            onDrop={handlePreviewDrop}
                                            className="relative rounded-lg overflow-hidden"
                                            style={{
                                                willChange: 'outline, background-color',
                                                transition: 'outline 0.2s ease, background-color 0.2s ease'
                                            }}
                                        >
                                            
                                            <div
                                                className="absolute inset-0 pointer-events-none z-10"
                                                style={{
                                                    outline: isPreviewDragging ? '4px dashed rgb(232, 156, 76)' : 'none',
                                                    backgroundColor: isPreviewDragging ? 'rgba(232, 156, 76, 0.1)' : 'transparent',
                                                    transition: 'outline 0.2s ease, background-color 0.2s ease'
                                                }}
                                            />

                                            {modelUrl ? (
                                                <>
                                                    <ModelViewer
                                                        key={modelUrl}
                                                        modelPath={modelUrl}
                                                        height="600px"
                                                        backgroundColor="#f8f4e9"
                                                        scale={scale}
                                                        autoRotate={autoRotate}
                                                        showGrid={showGrid}
                                                        lightIntensity={1.0}
                                                        onModelLoaded={handleModelLoaded}
                                                    />
                                                    {/* 拖拽提示 -  使用 opacity 过渡 */}
                                                    <div
                                                        className="absolute inset-0 flex items-center justify-center backdrop-blur-sm z-20"
                                                        style={{
                                                            backgroundColor: isPreviewDragging ? 'rgba(232, 156, 76, 0.3)' : 'transparent',
                                                            opacity: isPreviewDragging ? 1 : 0,
                                                            pointerEvents: isPreviewDragging ? 'auto' : 'none',
                                                            transition: 'opacity 0.2s ease, background-color 0.2s ease',
                                                            willChange: 'opacity, background-color'
                                                        }}
                                                    >
                                                        <div
                                                            className="bg-tang-white px-6 py-4 rounded-lg shadow-xl border-2 border-tang-ochre"
                                                            style={{
                                                                transform: isPreviewDragging ? 'scale(1)' : 'scale(0.95)',
                                                                transition: 'transform 0.2s ease',
                                                                willChange: 'transform'
                                                            }}
                                                        >
                                                            <Upload className="w-12 h-12 text-tang-ochre mx-auto mb-2" />
                                                            <p className="text-tang-black font-serif font-semibold">释放以替换模型</p>
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="h-[600px] flex items-center justify-center bg-gradient-to-br from-tang-ochre/5 to-tang-red/5 rounded-lg">
                                                    <div className="text-center">
                                                        <FileBox className="w-16 h-16 mx-auto mb-4 text-tang-ochre/30" />
                                                        <p className="text-tang-black/50">请上传 GLB 文件以预览</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="bg-gray-900 rounded-lg p-6 overflow-x-auto">
                                            <pre className="text-sm text-green-400 font-mono">
                                                {selectedFile ? JSON.stringify({
                                                    fileName: selectedFile.name,
                                                    fileSize: formatFileSize(selectedFile.size),
                                                    fileType: selectedFile.type,
                                                    lastModified: new Date(selectedFile.lastModified).toISOString(),
                                                    modelStats: parseResult?.stats || null
                                                }, null, 2) : '// 请上传 GLB 文件'}
                                            </pre>
                                        </div>
                                    )}
                                </div>

                                {/* 底部状态栏 */}
                                {modelUrl && viewMode === 'preview' && (
                                    <div className="border-t border-tang-ochre/20 px-6 py-3 bg-tang-ochre/5">
                                        <div className="flex items-center justify-between text-sm text-tang-black/60">
                                            <span>缩放: {scale.toFixed(1)}x</span>
                                            <span>自动旋转: {autoRotate ? '开' : '关'}</span>
                                            <span>网格: {showGrid ? '显示' : '隐藏'}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 解析结果 */}
                    {parseResult && (
                        <div className={`bg-tang-white rounded-lg shadow-xl border-2 p-6 transition-all duration-300 ${parseResult.success ? 'border-tang-green/50' : 'border-tang-red/50'
                            }`}>
                            <h2 className="text-lg font-serif font-semibold text-tang-black mb-4 flex items-center gap-2">
                                {parseResult.success ? (
                                    <CheckCircle className="w-5 h-5 text-tang-green" />
                                ) : (
                                    <XCircle className="w-5 h-5 text-tang-red" />
                                )}
                                解析结果
                            </h2>

                            <div className={`p-4 rounded-lg ${parseResult.success ? 'bg-tang-green/10' : 'bg-tang-red/10'
                                }`}>
                                <p className={`text-sm font-medium ${parseResult.success ? 'text-tang-green' : 'text-tang-red'
                                    }`}>
                                    {parseResult.message}
                                </p>
                                {parseResult.error && (
                                    <p className="text-xs text-tang-red/80 mt-2">
                                        {parseResult.error}
                                    </p>
                                )}
                            </div>

                            {/* 模型统计信息 */}
                            {parseResult.success && parseResult.stats && (
                                <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                                    <div className="bg-tang-ochre/5 p-4 rounded-lg border border-tang-ochre/20">
                                        <p className="text-xs text-tang-black/50 mb-1">文件名</p>
                                        <p className="text-sm font-mono text-tang-black truncate">
                                            {parseResult.stats.fileName}
                                        </p>
                                    </div>
                                    <div className="bg-tang-ochre/5 p-4 rounded-lg border border-tang-ochre/20">
                                        <p className="text-xs text-tang-black/50 mb-1">文件大小</p>
                                        <p className="text-sm font-mono text-tang-black">
                                            {parseResult.stats.fileSize}
                                        </p>
                                    </div>
                                    <div className="bg-tang-ochre/5 p-4 rounded-lg border border-tang-ochre/20">
                                        <p className="text-xs text-tang-black/50 mb-1">顶点数</p>
                                        <p className="text-sm font-mono text-tang-black">
                                            {parseResult.stats.vertices.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="bg-tang-ochre/5 p-4 rounded-lg border border-tang-ochre/20">
                                        <p className="text-xs text-tang-black/50 mb-1">面数</p>
                                        <p className="text-sm font-mono text-tang-black">
                                            {parseResult.stats.faces.toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="bg-tang-ochre/5 p-4 rounded-lg border border-tang-ochre/20">
                                        <p className="text-xs text-tang-black/50 mb-1">材质数</p>
                                        <p className="text-sm font-mono text-tang-black">
                                            {parseResult.stats.materials}
                                        </p>
                                    </div>
                                    <div className="bg-tang-ochre/5 p-4 rounded-lg border border-tang-ochre/20">
                                        <p className="text-xs text-tang-black/50 mb-1">动画数</p>
                                        <p className="text-sm font-mono text-tang-black">
                                            {parseResult.stats.animations}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 操作按钮 */}
                    {selectedFile && (
                        <div className="bg-tang-white rounded-lg shadow-xl p-6 border-2 border-tang-ochre/20">
                            <h2 className="text-lg font-serif font-semibold text-tang-black mb-4">操作</h2>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={handleDownload}
                                    className="px-4 py-3 bg-gradient-to-r from-tang-ochre to-tang-red text-white rounded-lg hover:shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-2 font-medium"
                                >
                                    <Download className="w-4 h-4" />
                                    下载文件
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="px-4 py-3 bg-tang-ochre/10 text-tang-ochre rounded-lg hover:bg-tang-ochre/20 transition-colors flex items-center justify-center gap-2 font-medium border border-tang-ochre/30"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    重新测试
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 使用说明 */}
                    <div className="bg-tang-white/95 backdrop-blur-sm rounded-lg shadow-xl p-8 border-2 border-tang-ochre/20">
                        <h2 className="text-xl font-serif font-semibold text-tang-black mb-6 flex items-center gap-2">
                            <AlertCircle className="w-6 h-6 text-tang-ochre" />
                            使用说明
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-gradient-to-br from-tang-ochre/10 to-tang-red/5 p-5 rounded-lg border-l-4 border-tang-ochre">
                                <h3 className="font-serif font-semibold text-tang-black mb-2 flex items-center gap-2">
                                    <Upload className="w-4 h-4 text-tang-ochre" />
                                    上传文件
                                </h3>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    点击上传区域选择文件，或将GLB文件拖拽到上传框中。支持文件大小最大100MB。
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-tang-red/10 to-tang-blue/5 p-5 rounded-lg border-l-4 border-tang-red">
                                <h3 className="font-serif font-semibold text-tang-black mb-2 flex items-center gap-2">
                                    <Box className="w-4 h-4 text-tang-red" />
                                    查看模型
                                </h3>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    上传成功后，3D预览区会自动显示模型。使用鼠标左键旋转、右键平移、滚轮缩放。
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-tang-blue/10 to-tang-green/5 p-5 rounded-lg border-l-4 border-tang-blue">
                                <h3 className="font-serif font-semibold text-tang-black mb-2 flex items-center gap-2">
                                    <RotateCw className="w-4 h-4 text-tang-blue" />
                                    替换模型
                                </h3>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    在预览区显示后，可以直接拖拽新的GLB文件到3D预览区域，快速替换当前模型。
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
