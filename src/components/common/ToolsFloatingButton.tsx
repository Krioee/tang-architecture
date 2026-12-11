import { motion } from "framer-motion";
import { Box, Package, Eraser } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Scroll, ImageIcon, Crosshair } from "lucide-react";

const toolLinks = [
  {
    path: "/model-test",
    label: "乐天观筑",
    icon: Box,
    description: "观其形制，察其精微——模型预览"
  },
  {
    path: "/png-to-webp",
    label: "丹青化境",
    icon: ImageIcon,
    description: "丹青妙笔，化境新生——图像转换"
  },
  {
    path: "/coordinate-debugger",
    label: "经纬定位",
    icon: Crosshair,
    description: "经纬天地，定位精准——坐标获取"
  },
  {
    path: "/background-remover",
    label: "素影清尘",
    icon: Eraser,
    description: "素影轻拂，清除尘埃——去背工具"
  },
];

export default function ToolsFloatingButton() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();


  const allowedPaths = ['/minju', '/guanshi', '/zhaidi', '/yuanlin'];
  if (!allowedPaths.includes(location.pathname)) {
    return null;
  }

  return (
    <div
      key={location.pathname}
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <motion.button
        initial={{ scale: 0.8, opacity: 0, x: 20 }}
        animate={{ scale: 1, opacity: 1, x: 0 }}
        transition={{ delay: 0.5, duration: 0.5, ease: "easeOut" }}
        whileHover={{ scale: 1.1, x: -5 }}
        whileTap={{ scale: 0.95 }}
        className="fixed top-[calc(50%-200px)] right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 via-tang-ochre to-red-600 shadow-2xl hover:shadow-yellow-500/50 transition-all duration-300 flex items-center justify-center group border-4 border-white/20"
        title="乐天锦囊"
        aria-label="打开乐天锦囊菜单"
      >
        {/* 背景光晕效果 */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-400/30 to-red-500/30 blur-md animate-pulse" />

        {/* 图标 - 使用 Package（锦囊/包裹）图标 */}
        <Package className="relative w-8 h-8 text-white drop-shadow-lg group-hover:rotate-12 transition-transform duration-300" />

        {/* 提示文字 - 悬停显示 */}
        <span className="absolute right-full mr-3 px-3 py-1.5 bg-tang-black/90 text-white text-sm rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
          乐天锦囊
        </span>
      </motion.button>

      {/* 下拉菜单 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[calc(50%-200px)] right-24 z-50 w-56 bg-tang-white border border-tang-ochre/30 rounded-lg shadow-lg py-2"
          >
            {toolLinks.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.path}
                  to={tool.path}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 hover:bg-tang-ochre/10 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-tang-ochre/10 flex items-center justify-center flex-shrink-0">
                      <Icon size={16} className="text-tang-ochre" />
                    </div>
                    <div>
                      <div className="text-sm font-sans text-tang-black font-medium">{tool.label}</div>
                      <div className="text-xs font-sans text-tang-black/50 mt-0.5">{tool.description}</div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
