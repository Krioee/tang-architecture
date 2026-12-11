import { motion, AnimatePresence } from "framer-motion";
import { X, Coins, Package, Hammer, Home, Wheat, Lightbulb, type LucideIcon } from "lucide-react";
import type { PeriodPrices, TangPrice } from "@/data/tangPrices";

interface TangPricePanelProps {
    periodData: PeriodPrices | null;
    onClose: () => void;
}

// 分类图标映射
const categoryIcons: Record<string, LucideIcon> = {
    material: Package,
    labor: Hammer,
    food: Wheat,
    housing: Home,
};

// 分类颜色映射
const categoryColors: Record<string, string> = {
    material: "bg-tang-ochre/10 border-tang-ochre/25 text-tang-ochre",
    labor: "bg-orange-50 border-orange-200 text-orange-900",
    food: "bg-green-50 border-green-200 text-green-900",
    housing: "bg-purple-50 border-purple-200 text-purple-900",
};

// 分类标签
const categoryLabels: Record<string, string> = {
    material: "建筑材料",
    labor: "人工费用",
    food: "生活物资",
    housing: "居住成本",
};

export default function TangPricePanel({ periodData, onClose }: TangPricePanelProps) {
    if (!periodData) return null;

    // 按分类分组
    const groupedPrices = periodData.prices.reduce((acc, price) => {
        if (!acc[price.category]) {
            acc[price.category] = [];
        }
        acc[price.category].push(price);
        return acc;
    }, {} as Record<string, TangPrice[]>);

    return (
        <>
            {/* 遮罩层 - 点击外部关闭 */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9998] bg-tang-black/50 backdrop-blur-sm"
                onClick={onClose}
                aria-label="点击关闭物价面板"
            />

            {/* 面板容器 */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-10 lg:p-20"
                onClick={(e) => {

                    if (e.target === e.currentTarget) {
                        onClose();
                    }
                }}
            >
                {/* 实际内容区域 - 阻止事件冒泡 */}
                <div
                    className="relative w-full max-w-5xl max-h-full bg-tang-white rounded-2xl shadow-2xl border-2 border-tang-ochre/30 flex flex-col overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* 关闭按钮 */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-10 p-2 rounded-full hover:bg-tang-ochre/10 transition-colors"
                        aria-label="关闭"
                    >
                        <X className="w-5 h-5 text-tang-black/60" />
                    </button>

                    {/* 头部 */}
                    <div className="bg-gradient-to-r from-tang-ochre/20 to-tang-red/10 p-6 border-b border-tang-ochre/20">
                        <div className="flex items-center gap-3 mb-2">
                            <Coins className="w-8 h-8 text-tang-ochre" />
                            <h2 className="text-2xl md:text-3xl font-serif text-tang-red font-bold">
                                唐代实时物价
                            </h2>
                        </div>
                        <p className="text-sm text-tang-black/70">
                            {periodData.period}（{periodData.year}）· 建筑相关物资价格参考
                        </p>
                    </div>

                    {/* 内容区域 - 可滚动 */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {/* 建筑费用估算 */}
                        {periodData.buildingCostEstimate && (
                            <div className="bg-gradient-to-br from-tang-ochre/10 to-tang-red/5 rounded-xl p-6 border-2 border-tang-ochre/30">
                                <h3 className="text-xl font-serif text-tang-red mb-4 flex items-center gap-2">
                                    <Home className="w-6 h-6" />
                                    {periodData.buildingCostEstimate.title}
                                </h3>
                                <div className="bg-white/50 rounded-lg p-4 mb-4">
                                    <p className="text-3xl font-bold text-tang-ochre text-center">
                                        {periodData.buildingCostEstimate.estimate}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-tang-black/70 mb-2">费用明细：</p>
                                    {periodData.buildingCostEstimate.breakdown.map((item, index) => (
                                        <div key={index} className="flex items-start gap-2 text-sm text-tang-black/70">
                                            <span className="text-tang-red mt-0.5">◆</span>
                                            <span>{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 各类物价 */}
                        {Object.entries(groupedPrices).map(([category, prices]) => {
                            const Icon = categoryIcons[category] || Package;
                            const colorClass = categoryColors[category] || "bg-gray-50 border-gray-200 text-gray-900";
                            const label = categoryLabels[category] || category;

                            return (
                                <div key={category}>
                                    <h3 className={`text-lg font-serif mb-3 flex items-center gap-2 ${colorClass.split(' ').pop()}`}>
                                        <Icon className="w-5 h-5" />
                                        {label}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {prices.map((price) => (
                                            <motion.div
                                                key={price.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`rounded-lg p-4 border ${colorClass}`}
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="font-medium text-base">{price.item}</h4>
                                                    <span className="text-lg font-bold text-tang-red whitespace-nowrap">
                                                        {price.price}
                                                        <span className="text-xs ml-1">{price.unit}</span>
                                                    </span>
                                                </div>
                                                <p className="text-xs text-tang-black/70 mb-1">{price.description}</p>
                                                {price.note && (
                                                    <p className="flex items-start gap-1.5 text-xs text-tang-black/50 italic">
                                                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                                        <span>{price.note}</span>
                                                    </p>
                                                )}
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}

                        {/* 货币购买力说明 */}
                        <div className="bg-tang-ochre/10 rounded-lg p-4 border border-tang-ochre/20">
                            <h4 className="text-sm font-serif text-tang-ochre mb-2 flex items-center gap-2">
                                <Coins className="w-4 h-4" />
                                货币购买力参考
                            </h4>
                            <ul className="space-y-1 text-xs text-tang-black/70">
                                <li>• 1贯 = 1000文</li>
                                <li>• 1石米 ≈ 200-300文（可养活1人1个月）</li>
                                <li>• 1匹绢 ≈ 800-1200文（可作货币流通）</li>
                                <li>• 普通工匠日薪 ≈ 30-50文</li>
                                <li>• 熟练工匠日薪 ≈ 60-100文</li>
                                <li>• 白居易左拾遗月薪 ≈ 25000文</li>
                            </ul>
                        </div>

                        {/* 底部说明 */}
                        <div className="pt-4 border-t border-tang-ochre/20">
                            <p className="text-xs text-tang-black/50 text-center italic">
                                注：以上价格为唐代元和至大和年间长安、洛阳地区参考价，实际价格会因年份、季节、地域有所波动
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </>
    );
}
