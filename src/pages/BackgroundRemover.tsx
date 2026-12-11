import { useState, useRef, useCallback } from 'react';
import { Upload, Image as ImageIcon, Download, Eraser, Settings, Box, Crosshair, XCircle, Sparkles, CheckCircle2, Clock3, Lightbulb } from 'lucide-react';
import LazyImage from "@/components/common/LazyImage";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";
import { Link } from 'react-router-dom';
import { removeBackground } from "@imgly/background-removal";
import { formatFileSize } from '@/lib/utils';
import unifiedBg from "@/assets/xs-tang-prosperity.webp";

interface ProcessingResult {
    success: boolean;
    originalSize: number;
    processedSize: number;
    processedDataUrl?: string;
    error?: string;
}

export default function BackgroundRemover() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const [processingResult, setProcessingResult] = useState<ProcessingResult | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [progress, setProgress] = useState<number>(0);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const resultCanvasRef = useRef<HTMLCanvasElement>(null);

    // 验证图片文件
    const validateImageFile = (file: File): { valid: boolean; error?: string } => {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type)) {
            return { valid: false, error: '文件格式错误：仅支持 JPG/PNG 文件' };
        }

        const maxSize = 20 * 1024 * 1024; // 20MB
        if (file.size > maxSize) {
            return { valid: false, error: `文件过大：${formatFileSize(file.size)}，最大支持 20MB` };
        }

        return { valid: true };
    };

    // 处理文件选择
    const handleFileSelect = useCallback((file: File) => {
        const validation = validateImageFile(file);
        if (!validation.valid) {
            setProcessingResult({
                success: false,
                originalSize: 0,
                processedSize: 0,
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
        setProcessingResult(null);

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


    const removeBackgroundSmart = useCallback(async () => {
        if (!selectedFile) return;

        setIsProcessing(true);
        setProgress(0);

        try {
            const blob = await removeBackground(selectedFile, {
                progress: (key, current, total) => {
                    const percent = Math.round((current / total) * 100);
                    setProgress(percent);
                },
                debug: false // 关闭调试日志
            });

            // 将 Blob 转换为 Data URL
            const processedDataUrl = URL.createObjectURL(blob);

            // 估算处理后的大小
            const processedSize = blob.size;

            setProcessingResult({
                success: true,
                originalSize: selectedFile.size,
                processedSize: processedSize,
                processedDataUrl: processedDataUrl
            });

            setIsProcessing(false);
            setProgress(100);
        } catch (error) {
            setProcessingResult({
                success: false,
                originalSize: selectedFile.size,
                processedSize: 0,
                error: '智能处理失败，请换张图片或检查图片格式'
            });
            setIsProcessing(false);
            setProgress(0);
        }
    }, [selectedFile]);

    // 下载处理后的图片
    const handleDownload = () => {
        if (!processingResult?.processedDataUrl) return;

        const link = document.createElement('a');
        link.href = processingResult.processedDataUrl;
        link.download = `removed_bg_${selectedFile?.name || 'image.png'}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // 重置
    const handleReset = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl('');
        setProcessingResult(null);
        setShowPreview(false);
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
                            className="flex items-center gap-2 px-4 py-2 rounded-full text-tang-black/60 hover:text-tang-ochre hover:bg-tang-ochre/10 transition-all text-sm"
                        >
                            <Crosshair size={16} />
                            <span>经纬定位</span>
                        </Link>
                        <Link
                            to="/background-remover"
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-tang-ochre/10 text-tang-ochre font-medium text-sm transition-all"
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
                    <Sparkles className="w-10 h-10 text-tang-ochre" />
                    <h1 className="text-4xl font-serif font-bold text-tang-red">
                        素影清尘
                    </h1>
                </div>
                <p className="text-lg font-sans text-tang-ochre mb-4">
                    素影轻拂，清除尘埃，智取主体之美
                </p>
                <div className="flex flex-col items-center gap-1 text-sm text-tang-black/60">
                    <span>智能识别主体 · 边缘细节尽量保住</span>
                    <span>保留发丝细节 · 导出透明PNG</span>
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

                        {/* 上传提示内容 */}
                        <div className="relative z-10 text-center space-y-4">
                            <div className="w-20 h-20 mx-auto bg-tang-ochre/10 rounded-full flex items-center justify-center">
                                <Upload className="w-10 h-10 text-tang-ochre" />
                            </div>
                            <div>
                                <p className="text-xl font-serif text-tang-black mb-2">
                                    点击或拖拽上传图片
                                </p>
                                <p className="text-sm text-tang-black/60 font-sans">
                                    支持 JPG、PNG 格式，最大 20MB
                                </p>
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".jpg,.jpeg,.png"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileSelect(file);
                            }}
                            className="hidden"
                        />
                    </div>

                    
                    {selectedFile && (
                        <div className="bg-tang-white rounded-lg shadow-xl p-6 border border-tang-ochre/30">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-serif text-tang-red flex items-center gap-2">
                                    <Settings className="w-5 h-5" />
                                    去背设置
                                </h3>
                                <button
                                    onClick={handleReset}
                                    className="px-4 py-2 text-sm text-tang-black/70 bg-tang-ochre/10 rounded-lg hover:bg-tang-ochre/20 transition-colors"
                                >
                                    重新上传
                                </button>
                            </div>

                            {/* 执行按钮 */}
                            <button
                                onClick={removeBackgroundSmart}
                                disabled={isProcessing}
                                className="w-full mt-6 px-6 py-3 bg-tang-ochre text-white rounded-lg hover:bg-tang-ochre/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-serif"
                            >
                                {isProcessing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        正在仔细抠图... {progress}%
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-5 h-5" />
                                        开始智能抠图
                                    </>
                                )}
                            </button>

                            
                            {isProcessing && (
                                <div className="mt-4">
                                    <div className="w-full bg-tang-ochre/20 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-gradient-to-r from-tang-ochre to-tang-red h-full transition-all duration-300 ease-out"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-tang-black/50 mt-2 text-center">
                                        {progress < 30 && '正在加载识别模型...'}
                                        {progress >= 30 && progress < 70 && '正在分析图像内容...'}
                                        {progress >= 70 && progress < 100 && '正在生成透明背景...'}
                                        {progress === 100 && '处理完成！'}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    
                    {showPreview && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* 左侧：原图 */}
                            <div className="bg-tang-white rounded-lg shadow-xl p-6 border border-tang-ochre/30">
                                <h3 className="text-lg font-serif text-tang-red mb-4 flex items-center gap-2">
                                    <ImageIcon className="w-5 h-5" />
                                    原始图片
                                </h3>
                                <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                    {previewUrl && (
                                        <img
                                            src={previewUrl}
                                            alt="原始图片"
                                            className="w-full h-full object-contain"
                                        />
                                    )}
                                </div>
                                {selectedFile && (
                                    <div className="mt-4 text-sm text-tang-black/60 space-y-1">
                                        <p>文件名：{selectedFile.name}</p>
                                        <p>大小：{formatFileSize(selectedFile.size)}</p>
                                    </div>
                                )}
                            </div>

                            {/* 右侧：去背后效果 */}
                            <div className="bg-tang-white rounded-lg shadow-xl p-6 border border-tang-ochre/30">
                                <h3 className="text-lg font-serif text-tang-red mb-4 flex items-center gap-2">
                                    <Eraser className="w-5 h-5" />
                                    去背效果
                                </h3>
                                <div className="relative aspect-square rounded-lg overflow-hidden">
                                    {/* 棋盘格背景，用于显示透明区域 */}
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            backgroundImage: `
                                                linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
                                                linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
                                                linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
                                                linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)
                                            `,
                                            backgroundSize: '20px 20px',
                                            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                                        }}
                                    />

                                    {processingResult?.success && processingResult.processedDataUrl ? (
                                        <img
                                            src={processingResult.processedDataUrl}
                                            alt="去背后图片"
                                            className="relative w-full h-full object-contain z-10"
                                        />
                                    ) : (
                                        <div className="relative w-full h-full flex items-center justify-center z-10">
                                            <p className="text-tang-black/50 text-center">
                                                {isProcessing ? (
                                                    <div className="flex flex-col items-center gap-3">
                                                        <div className="w-10 h-10 border-4 border-tang-ochre border-t-transparent rounded-full animate-spin" />
                                                        <span>正在处理...</span>
                                                    </div>
                                                ) : (
                                                    '点击上方"开始去背"按钮查看效果'
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* 处理结果信息 */}
                                {processingResult && (
                                    <div className="mt-4 space-y-2">
                                        {processingResult.success ? (
                                            <>
                                                <div className="flex items-center gap-2 text-green-600">
                                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                    <span className="text-sm font-medium">处理成功</span>
                                                </div>
                                                <div className="text-sm text-tang-black/60 space-y-1">
                                                    <p>原始大小：{formatFileSize(processingResult.originalSize)}</p>
                                                    <p>输出格式：PNG（透明背景）</p>
                                                </div>
                                                <button
                                                    onClick={handleDownload}
                                                    className="w-full mt-3 px-4 py-2 bg-tang-red text-white rounded-lg hover:bg-tang-red/90 transition-colors flex items-center justify-center gap-2 font-serif"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    下载透明PNG
                                                </button>
                                            </>
                                        ) : (
                                            <div className="flex items-center gap-2 text-red-600">
                                                <XCircle className="w-5 h-5" />
                                                <span className="text-sm">{processingResult.error}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 使用说明 */}
                    <div className="bg-tang-white/80 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-tang-ochre/20">
                        <h3 className="text-lg font-serif text-tang-red mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            使用指南
                        </h3>

                        
                        <div className="mb-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-5 border border-tang-ochre/20">
                            <div className="flex items-center gap-2 mb-3">
                                <Sparkles className="w-6 h-6 text-tang-ochre" />
                                <h4 className="font-medium text-tang-black text-lg">智能抠图技术</h4>
                            </div>
                            <div className="space-y-2 text-sm text-tang-black/70">
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                                    <span><strong>智能识别：</strong>自动识别人物、动物、物品等主体</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                                    <span><strong>精细边缘：</strong>完美保留发丝、羽毛等细节</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                                    <span><strong>复杂背景：</strong>支持任意背景类型，不受颜色干扰</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                                    <span><strong>安全保护：</strong>不会误删白色衣服或浅色物体</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                                    <span><strong>处理时间：</strong>约 1-3 秒（首次需加载识别模型）</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-tang-black/70">
                            <div className="space-y-2">
                                <div className="font-medium text-tang-ochre flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-tang-ochre/10 flex items-center justify-center text-xs font-bold">1</span>
                                    上传图片
                                </div>
                                <p>支持 JPG、PNG 格式，最大 20MB。建议图片清晰度高、主体明确。</p>
                            </div>
                            <div className="space-y-2">
                                <div className="font-medium text-tang-ochre flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-tang-ochre/10 flex items-center justify-center text-xs font-bold">2</span>
                                    开始处理
                                </div>
                                <p>点击“开始智能抠图”按钮，系统会自动识别并提取主体。</p>
                            </div>
                            <div className="space-y-2">
                                <div className="font-medium text-tang-ochre flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-tang-ochre/10 flex items-center justify-center text-xs font-bold">3</span>
                                    下载结果
                                </div>
                                <p>处理完成后预览效果，满意后点击“下载透明PNG”保存文件。</p>
                            </div>
                        </div>

                        
                        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div className="text-sm text-blue-900">
                                    <p className="mb-2 flex items-center gap-1.5 font-medium">
                                        <Lightbulb className="h-4 w-4" />
                                        <span>温馨提示</span>
                                    </p>
                                    <ul className="space-y-1.5 text-blue-800">
                                        <li className="flex items-start gap-2">
                                            <span className="text-orange-500 mt-0.5">•</span>
                                            <span>首次使用需下载识别模型（约 10-50MB），后续会自动缓存，无需重复下载</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-orange-500 mt-0.5">•</span>
                                            <span>自动识别主体，<strong>尽量避免误删白色衣服或浅色物体</strong>，用起来更稳妥</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-orange-500 mt-0.5">•</span>
                                            <span>处理过程中请保持页面打开，不要关闭浏览器标签页</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* 隐藏的 Canvas 元素用于处理图片 */}
            <canvas ref={canvasRef} className="hidden" />
        </div>
    );
}
