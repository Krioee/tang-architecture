import { useState, useRef, useCallback } from 'react';
import { Upload, Image as ImageIcon, Download, RefreshCw, CheckCircle, XCircle, AlertCircle, Settings, Zap, ImageDown, Box, Crosshair, Eraser } from 'lucide-react';
import LazyImage from "@/components/common/LazyImage";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";
import { Link } from 'react-router-dom';
import { formatFileSize } from '@/lib/utils';
import unifiedBg from "@/assets/xs-tang-prosperity.webp";

interface ConversionResult {
    success: boolean;
    originalSize: number;
    webpSize: number;
    compressionRatio: number;
    webpDataUrl?: string;
    error?: string;
}

export default function PngToWebpConverter() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const [conversionResult, setConversionResult] = useState<ConversionResult | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [quality, setQuality] = useState(80);
    const [isConverting, setIsConverting] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // 验证PNG文件
    const validatePNGFile = (file: File): { valid: boolean; error?: string } => {
        if (!file.name.toLowerCase().endsWith('.png')) {
            return { valid: false, error: '文件格式错误：仅支持 .png 文件' };
        }

        const maxSize = 50 * 1024 * 1024; // 50MB
        if (file.size > maxSize) {
            return { valid: false, error: `文件过大：${formatFileSize(file.size)}，最大支持 50MB` };
        }

        return { valid: true };
    };

    // 处理文件选择
    const handleFileSelect = useCallback((file: File) => {
        const validation = validatePNGFile(file);
        if (!validation.valid) {
            setConversionResult({
                success: false,
                originalSize: 0,
                webpSize: 0,
                compressionRatio: 0,
                error: validation.error
            });
            return;
        }

        // 清理之前的URL
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        // 创建预览URL
        const url = URL.createObjectURL(file);
        setSelectedFile(file);
        setPreviewUrl(url);
        setConversionResult(null);

        // 首次上传时显示预览区
        if (!showPreview) {
            setShowPreview(true);
        }
    }, [previewUrl, showPreview]);

    // 处理拖拽事件
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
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

    // PNG转WebP核心函数
    const convertToWebP = async (): Promise<ConversionResult> => {
        if (!selectedFile || !previewUrl) {
            throw new Error('请先选择PNG文件');
        }

        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                try {
                    // 创建Canvas
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;

                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        reject(new Error('无法获取Canvas上下文'));
                        return;
                    }

                    // 绘制图片
                    ctx.drawImage(img, 0, 0);

                    // 转换为WebP
                    const webpDataUrl = canvas.toDataURL('image/webp', quality / 100);

                    // 计算WebP大小
                    const base64Data = webpDataUrl.split(',')[1];
                    const webpSize = Math.round((base64Data.length * 3) / 4);

                    // 计算压缩率
                    const compressionRatio = ((selectedFile.size - webpSize) / selectedFile.size * 100);

                    resolve({
                        success: true,
                        originalSize: selectedFile.size,
                        webpSize: webpSize,
                        compressionRatio: compressionRatio,
                        webpDataUrl: webpDataUrl
                    });
                } catch (error) {
                    reject(error);
                }
            };

            img.onerror = () => {
                reject(new Error('图片加载失败'));
            };

            img.src = previewUrl;
        });
    };

    // 开始转换
    const handleConvert = async () => {
        if (!selectedFile) {
            setConversionResult({
                success: false,
                originalSize: 0,
                webpSize: 0,
                compressionRatio: 0,
                error: '请先选择PNG文件'
            });
            return;
        }

        setIsConverting(true);

        try {
            const result = await convertToWebP();
            setConversionResult(result);
        } catch (error) {
            setConversionResult({
                success: false,
                originalSize: selectedFile.size,
                webpSize: 0,
                compressionRatio: 0,
                error: error instanceof Error ? error.message : '转换失败'
            });
        } finally {
            setIsConverting(false);
        }
    };

    // 下载WebP文件
    const handleDownload = () => {
        if (conversionResult?.webpDataUrl && selectedFile) {
            const link = document.createElement('a');
            link.href = conversionResult.webpDataUrl;
            link.download = selectedFile.name.replace('.png', '.webp');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    // 重置
    const handleReset = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl('');
        setConversionResult(null);
        setQuality(80);
        setShowPreview(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="min-h-screen bg-tang-white">
            
            <div className="fixed inset-0 z-0">
                <LazyImage
                    src={unifiedBg}
                    alt="唐代长安城盛世景象"
                    className="w-full h-full object-cover"
                    placeholderColor="#E8D5B7"
                />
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
                            className="flex items-center gap-2 px-4 py-2 rounded-full text-tang-black/60 hover:text-tang-ochre hover:bg-tang-ochre/10 transition-all text-sm"
                        >
                            <Box size={16} />
                            <span>乐天观筑</span>
                        </Link>
                        <Link
                            to="/png-to-webp"
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-tang-ochre/10 text-tang-ochre font-medium text-sm transition-all"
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
                    <ImageDown className="w-10 h-10 text-tang-ochre" />
                    <h1 className="text-4xl font-serif font-bold text-tang-red">
                        丹青化境
                    </h1>
                </div>
                <p className="text-lg font-sans text-tang-ochre mb-4">
                    丹青妙笔，化境新生，古韵新颜并存
                </p>
                <div className="flex flex-col items-center gap-1 text-sm text-tang-black/60">
                    <span>智能压缩算法 · 保持高保真画质</span>
                    <span>上传后可调节画质等级以平衡体积</span>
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
                        {/* 虚线边框 */}
                        <div
                            className={`absolute inset-0 border-4 border-dashed rounded-lg pointer-events-none ${isDragging ? 'border-tang-red border-solid' : 'border-tang-ochre/30'
                                }`}
                            style={{
                                transition: 'border-color 0.2s ease, border-style 0.2s ease',
                                willChange: 'border-color, border-style'
                            }}
                        />

                        {/* 拖拽高亮背景 */}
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
                            accept=".png"
                            onChange={handleInputChange}
                            className="hidden"
                        />

                        {/* 上传图标 */}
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
                                呈上丹青，共赏画质之精妙
                            </h2>
                            <p className="text-lg text-tang-black/60 mb-4">
                                点击此处或拖拽文件
                            </p>
                            <div className="inline-block bg-tang-ochre/10 text-tang-ochre px-4 py-2 rounded-full text-sm font-medium">
                                支持 .png 格式 · 最大50MB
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

                    
                    {selectedFile && (
                        <div className="bg-tang-white rounded-lg shadow-xl p-6 border-2 border-tang-ochre/20">
                            <h2 className="text-lg font-serif font-semibold text-tang-black mb-4 flex items-center gap-2">
                                <Settings className="w-5 h-5 text-tang-ochre" />
                                转换参数设置
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-tang-black mb-2">
                                        WebP 质量: {quality}%
                                    </label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={quality}
                                        onChange={(e) => setQuality(Number(e.target.value))}
                                        className="w-full h-2 bg-tang-ochre/20 rounded-lg appearance-none cursor-pointer accent-tang-ochre"
                                    />
                                    <div className="flex justify-between text-xs text-tang-black/50 mt-1">
                                        <span>低质量 (更小文件)</span>
                                        <span>高质量 (更大文件)</span>
                                    </div>
                                </div>

                                <div className="bg-tang-ochre/5 p-4 rounded-lg border border-tang-ochre/20">
                                    <h3 className="text-sm font-medium text-tang-black mb-2 flex items-center gap-2">
                                        <Zap className="w-4 h-4 text-tang-ochre" />
                                        WebP 优势
                                    </h3>
                                    <ul className="text-xs text-tang-black/70 space-y-1">
                                        <li>• 比PNG平均减少 25-35% 文件大小</li>
                                        <li>• 支持透明度（Alpha通道）</li>
                                        <li>• 现代浏览器广泛支持（Chrome、Firefox、Safari、Edge）</li>
                                        <li>• 适合网页图片优化，提升加载速度</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    
                    {selectedFile && (
                        <div className="bg-tang-white rounded-lg shadow-xl p-6 border-2 border-tang-ochre/20">
                            <div className="grid grid-cols-3 gap-3">
                                <button
                                    onClick={handleConvert}
                                    disabled={isConverting}
                                    className={`px-4 py-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all ${isConverting
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-tang-ochre to-tang-red text-white hover:shadow-lg hover:scale-[1.02]'
                                        }`}
                                >
                                    {isConverting ? (
                                        <>
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                            转换中...
                                        </>
                                    ) : (
                                        <>
                                            <Zap className="w-4 h-4" />
                                            开始转换
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={handleDownload}
                                    disabled={!conversionResult?.success}
                                    className={`px-4 py-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all ${conversionResult?.success
                                        ? 'bg-tang-green text-white hover:bg-tang-green/90 hover:shadow-lg'
                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        }`}
                                >
                                    <Download className="w-4 h-4" />
                                    下载WebP
                                </button>

                                <button
                                    onClick={handleReset}
                                    className="px-4 py-3 bg-tang-ochre/10 text-tang-ochre rounded-lg hover:bg-tang-ochre/20 transition-colors flex items-center justify-center gap-2 font-medium border border-tang-ochre/30"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    重置
                                </button>
                            </div>
                        </div>
                    )}

                    
                    {conversionResult && (
                        <div className={`bg-tang-white rounded-lg shadow-xl border-2 p-6 transition-all duration-300 ${conversionResult.success ? 'border-tang-green/50' : 'border-tang-red/50'
                            }`}>
                            {/* 状态提示 */}
                            <div className="mb-6">
                                <h2 className="text-lg font-serif font-semibold text-tang-black mb-3 flex items-center gap-2">
                                    {conversionResult.success ? (
                                        <CheckCircle className="w-5 h-5 text-tang-green" />
                                    ) : (
                                        <XCircle className="w-5 h-5 text-tang-red" />
                                    )}
                                    转换{conversionResult.success ? '成功' : '失败'}
                                </h2>

                                {conversionResult.success ? (
                                    <div className="bg-tang-green/10 p-4 rounded-lg">
                                        <p className="text-sm text-tang-green font-medium mb-2">
                                            ✅ 转换完成！文件大小减少 {conversionResult.compressionRatio.toFixed(1)}%
                                        </p>
                                        <div className="grid grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <p className="text-tang-black/50 text-xs">原始大小</p>
                                                <p className="font-mono text-tang-black">{formatFileSize(conversionResult.originalSize)}</p>
                                            </div>
                                            <div>
                                                <p className="text-tang-black/50 text-xs">WebP大小</p>
                                                <p className="font-mono text-tang-green">{formatFileSize(conversionResult.webpSize)}</p>
                                            </div>
                                            <div>
                                                <p className="text-tang-black/50 text-xs">压缩率</p>
                                                <p className="font-mono text-tang-ochre">{conversionResult.compressionRatio.toFixed(1)}%</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-tang-red/10 p-4 rounded-lg">
                                        <p className="text-sm text-tang-red">
                                            ❌ {conversionResult.error}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* 图片对比预览 */}
                            {conversionResult.success && conversionResult.webpDataUrl && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* 原始PNG */}
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-medium text-tang-black flex items-center gap-2">
                                            <ImageIcon className="w-4 h-4 text-tang-ochre" />
                                            原始 PNG
                                        </h3>
                                        <div className="aspect-video bg-tang-ochre/5 rounded-lg overflow-hidden border border-tang-ochre/20 flex items-center justify-center">
                                            <img
                                                src={previewUrl}
                                                alt="原始PNG"
                                                className="max-w-full max-h-full object-contain"
                                            />
                                        </div>
                                        <div className="text-xs text-tang-black/60 space-y-1">
                                            <p>格式: PNG</p>
                                            <p>大小: {formatFileSize(conversionResult.originalSize)}</p>
                                        </div>
                                    </div>

                                    {/* 转换后WebP */}
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-medium text-tang-black flex items-center gap-2">
                                            <ImageIcon className="w-4 h-4 text-tang-green" />
                                            转换后 WebP
                                        </h3>
                                        <div className="aspect-video bg-tang-green/5 rounded-lg overflow-hidden border border-tang-green/20 flex items-center justify-center">
                                            <img
                                                src={conversionResult.webpDataUrl}
                                                alt="转换后WebP"
                                                className="max-w-full max-h-full object-contain"
                                            />
                                        </div>
                                        <div className="text-xs text-tang-black/60 space-y-1">
                                            <p>格式: WebP</p>
                                            <p>大小: {formatFileSize(conversionResult.webpSize)}</p>
                                            <p className="text-tang-green font-medium">
                                                节省: {conversionResult.compressionRatio.toFixed(1)}%
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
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
                                    上传图片
                                </h3>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    拖拽PNG文件或点击上传区域选择文件。支持最大50MB的PNG图片。
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-tang-red/10 to-tang-blue/5 p-5 rounded-lg border-l-4 border-tang-red">
                                <h3 className="font-serif font-semibold text-tang-black mb-2 flex items-center gap-2">
                                    <Settings className="w-4 h-4 text-tang-red" />
                                    调整参数
                                </h3>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    通过质量滑块控制压缩程度。质量越高，文件越大但画质越好。建议80%平衡点。
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-tang-blue/10 to-tang-green/5 p-5 rounded-lg border-l-4 border-tang-blue">
                                <h3 className="font-serif font-semibold text-tang-black mb-2 flex items-center gap-2">
                                    <Download className="w-4 h-4 text-tang-blue" />
                                    下载结果
                                </h3>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    转换完成后，查看左右对比效果，点击下载按钮保存WebP文件。
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
