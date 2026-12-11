import { useState, memo, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Box, Image as ImageIcon, ChevronDown, Crosshair, Eraser } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { path: "/", label: "首页" },
  { path: "/minju", label: "民居" },
  { path: "/guanshi", label: "官式" },
  { path: "/zhaidi", label: "宅邸" },
  { path: "/yuanlin", label: "园林" },
  { path: "/research", label: "考据说明" },
];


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

interface NavbarProps {
  variant?: "default" | "period";
}

const Navbar = memo(function Navbar({ variant = "default" }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const location = useLocation();
  const isPeriod = variant === "period";
  const desktopNavLinks = navLinks.slice(0, 5);
  const mobileNavLinks = navLinks;
  const activePillClass = isPeriod
    ? "bg-[rgba(139,69,19,0.12)] text-tang-red font-medium shadow-[inset_0_0_0_1px_rgba(139,69,19,0.08)]"
    : "bg-[rgba(158,42,43,0.12)] text-tang-red font-medium shadow-[inset_0_0_0_1px_rgba(158,42,43,0.08)]";
  const inactivePillClass = isPeriod
    ? "text-tang-black/72 hover:bg-[rgba(139,69,19,0.08)] hover:text-tang-red"
    : "text-tang-black/72 hover:bg-[rgba(158,42,43,0.08)] hover:text-tang-red";


  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          // 判断滚动方向
          if (currentScrollY > lastScrollY && currentScrollY > 100) {
            // 向下滚动且超过100px，隐藏导航栏
            setIsVisible(false);
          } else if (currentScrollY < lastScrollY) {
            // 向上滚动，显示导航栏
            setIsVisible(true);
          }

          lastScrollY = currentScrollY;
          ticking = false;
        });

        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  return (
    <motion.nav
      initial={{ y: 0 }}
      animate={{ y: isVisible ? 0 : -100 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed top-0 left-0 right-0 z-50 bg-transparent"
      style={{
        willChange: 'transform',
        transform: 'translateZ(0)',
        WebkitTransform: 'translateZ(0)'
      }}
    >
      <div
        className={cn(
          "relative mx-auto mt-3 flex w-[calc(100%-12rem)] max-w-[1120px] items-center justify-between rounded-full border px-2 py-2.5 backdrop-blur-md sm:w-[calc(100%-14rem)] sm:px-4 md:w-[calc(100%-16rem)] lg:w-[calc(100%-2rem)] xl:w-[calc(100%-20rem)]",
          isPeriod
            ? "border-tang-ochre/25 bg-[rgba(248,244,233,0.96)] shadow-[0_8px_30px_rgba(146,55,33,0.10)]"
            : "border-[#b86a2d]/25 bg-[rgba(244,232,200,0.88)] shadow-[0_10px_34px_rgba(80,20,16,0.16)]"
        )}
      >
        {/* 左侧：Logo */}
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2"
        >
          <span className="text-xl font-serif font-bold text-tang-black sm:text-2xl">乐天行</span>
          <span className="hidden text-sm font-serif text-tang-black/60 lg:inline">白居易与唐代建筑</span>
        </Link>

        {/* Desktop nav */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 transform items-center gap-5 lg:flex xl:gap-6">
          {desktopNavLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "relative rounded-full px-3 py-2 text-sm font-sans transition-colors duration-300",
                location.pathname === link.path ? activePillClass : inactivePillClass
              )}
            >
              <span className="relative z-10">{link.label}</span>
            </Link>
          ))}
        </div>

        {/* 右侧：考据说明 */}
        <div className="hidden lg:flex items-center gap-4">
          <Link
            to="/research"
            className={cn(
              "rounded-full px-3 py-2 text-sm font-sans transition-colors duration-300",
              location.pathname === "/research" ? activePillClass : inactivePillClass
            )}
          >
            考据说明
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setIsToolsOpen(true)}
            onMouseLeave={() => setIsToolsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setIsToolsOpen(true)}
              className={cn(
                "flex items-center gap-1 rounded-full px-3 py-2 text-sm transition-colors duration-300",
                inactivePillClass
              )}
              aria-expanded={isToolsOpen}
              aria-label="打开工具入口"
            >
              工具
              <ChevronDown className={cn("h-4 w-4 transition-transform", isToolsOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
              {isToolsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 top-full mt-2 w-60 rounded-lg border border-tang-ochre/25 bg-[rgba(248,244,233,0.96)] p-2 shadow-2xl backdrop-blur-xl"
                >
                  {toolLinks.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={tool.path}
                        to={tool.path}
                        onClick={() => setIsToolsOpen(false)}
                        className="flex items-start gap-3 rounded-md px-3 py-2.5 text-[rgba(26,26,26,0.78)] transition-colors hover:bg-tang-ochre/10 hover:text-tang-red"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#d8a339]" />
                        <span>
                          <span className="block text-sm">{tool.label}</span>
                          <span className="block text-xs text-[rgba(26,26,26,0.55)]">{tool.description}</span>
                        </span>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          className="p-2 text-tang-black lg:hidden"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cn(
              "mx-auto mt-2 w-[calc(100%-2rem)] overflow-hidden rounded-2xl border shadow-[0_16px_36px_rgba(80,20,16,0.14)] backdrop-blur-md lg:hidden",
              isPeriod
                ? "border-tang-ochre/20 bg-tang-white"
                : "border-[#b86a2d]/20 bg-[rgba(244,232,200,0.96)]"
            )}
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
              {mobileNavLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-sans transition-all duration-300",
                    location.pathname === link.path ? activePillClass : inactivePillClass
                  )}
                >
                  {link.label}
                </Link>
              ))}

              
              <div className="pt-3 border-t border-tang-ochre/20">
                <div className="text-xs font-sans text-tang-ochre/60 mb-2 px-2">实用工具</div>
                {toolLinks.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.path}
                      to={tool.path}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-full px-3 py-2 transition-all duration-300",
                        location.pathname === tool.path ? activePillClass : inactivePillClass
                      )}
                    >
                      <Icon size={16} />
                      <div>
                        <div className="text-sm">{tool.label}</div>
                        <div className="text-xs text-tang-black/50">{tool.description}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
});

export default Navbar;
