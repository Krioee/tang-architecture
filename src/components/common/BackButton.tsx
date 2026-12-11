import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
    /** 返回目标路径，默认为首页 */
    to?: string;
    /** 自定义类名 */
    className?: string;
    /** 是否显示文字，默认显示 */
    showText?: boolean;
    /** 自定义文字 */
    text?: string;
}

/**
 * 通用返回按钮组件
 * 固定在左上角，提供统一的返回导航体验
 */
export default function BackButton({
    to = '/',
    className = '',
    showText = true,
    text = '返回'
}: BackButtonProps) {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate(to)}
            className={`fixed top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 bg-tang-white/95 backdrop-blur-sm border-2 border-tang-ochre/30 rounded-lg shadow-lg hover:border-tang-red hover:shadow-xl transition-all duration-300 group active:scale-95 ${className}`}
            title="返回主应用"
        >
            <ArrowLeft className="w-5 h-5 text-tang-ochre group-hover:text-tang-red transition-colors" />
            {showText && (
                <span className="text-sm font-sans font-medium text-tang-black group-hover:text-tang-red transition-colors">
                    {text}
                </span>
            )}
        </button>
    );
}
