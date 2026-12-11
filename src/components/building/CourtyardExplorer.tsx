import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Home, Users, Moon, ArrowRightLeft, BookOpen, Ruler, Quote, Check } from "lucide-react";

interface CourtyardZone {
    id: string;
    name: string;
    icon: React.ReactNode;
    shortDesc: string;  // 简短描述（用于按钮悬停）
    fullDescription: string;  // 完整描述
    dimensions: string;  // 建筑尺寸
    historicalContext: string;  // 历史背景
    usage: string;  // 使用场景
    architecturalFeatures: string[];  // 建筑特色
    relatedPoem?: {  // 相关诗词
        title: string;
        lines: string[];
    };
    position: { x: number; y: number; width: number; height: number };
    color: string;
    accentColor: string;
}

export default function CourtyardExplorer() {
    const [selectedZone, setSelectedZone] = useState<string | null>(null);

    // 四合院区域定义
    const zones: CourtyardZone[] = [
        {
            id: "qiantang",
            name: "前堂",
            icon: <Users className="w-6 h-6" />,
            shortDesc: "会客议事之所",
            fullDescription: "前堂位于宅邸中轴线前端，是唐代官宦人家接待宾客、举行家族议事的重要场所。建筑采用抬梁式木构架，朱红立柱支撑起宽敞的厅堂空间，彰显主人身份地位。",
            dimensions: "面阔三间（约15米），进深两间（约10米），高约6米",
            historicalContext: "唐代《唐六典》规定，三品以上官员宅邸可建五间前堂，以下递减。前堂不仅是建筑空间，更是礼制秩序的体现。",
            usage: "日常接待来访宾客、举办家族会议、举行冠礼婚礼等重要仪式、节庆时宴请亲友",
            architecturalFeatures: ["抬梁式木构架", "朱红立柱配金色柱础", "彩绘斗拱装饰", "青瓦歇山顶", "雕花格扇门窗"],
            relatedPoem: {
                title: "题都城南庄",
                lines: ["去年今日此门中，人面桃花相映红。", "人面不知何处去，桃花依旧笑春风。"]
            },
            position: { x: 35, y: 10, width: 30, height: 25 },
            color: "bg-tang-red/20 hover:bg-tang-red/40",
            accentColor: "text-tang-red"
        },
        {
            id: "houqin",
            name: "后寝",
            icon: <Moon className="w-6 h-6" />,
            shortDesc: "家眷居住空间",
            fullDescription: "后寝位于中轴线后端，是宅邸中最私密的区域，供主人及家眷日常生活起居。与前堂的公共性形成鲜明对比，这里更注重舒适性与隐私保护。",
            dimensions: "面阔五间（约20米），进深三间（约12米），含卧室、书房、更衣室",
            historicalContext: "唐代贵族宅邸讲究'前堂后寝'的空间秩序，《礼记》云：'君子居必择乡，游必就士'，后寝体现了内外有别的儒家伦理。",
            usage: "主人夫妇卧室、子女居所、私人书房阅读、女眷刺绣女红、夜间休息",
            architecturalFeatures: ["双层保温墙体", "雕花木床配纱帐", "暖阁设计", "私密小天井", "精美屏风隔断"],
            relatedPoem: {
                title: "夜雨寄北",
                lines: ["君问归期未有期，巴山夜雨涨秋池。", "何当共剪西窗烛，却话巴山夜雨时。"]
            },
            position: { x: 35, y: 65, width: 30, height: 25 },
            color: "bg-tang-ochre/20 hover:bg-tang-ochre/40",
            accentColor: "text-tang-ochre"
        },
        {
            id: "dongxiang",
            name: "东厢房",
            icon: <Home className="w-6 h-6" />,
            shortDesc: "东侧配房·长子居所",
            fullDescription: "东厢房位于庭院东侧，按照'左尊右卑'的传统，通常由长子或重要客人居住。建筑风格与前堂呼应，但规模略小，体现等级秩序。",
            dimensions: "面阔三间（约12米），进深一间半（约6米），带独立小院",
            historicalContext: "《仪礼》记载：'主人就东阶，客就西阶'，东方在五行中属木，象征生长，故为长子居所。",
            usage: "长子卧室、客房接待、侍从住所、日常储物、读书习字",
            architecturalFeatures: ["单檐硬山顶", "木质格窗采光", "砖砌火炕取暖", "独立储物间", "小型书案区"],
            position: { x: 10, y: 35, width: 25, height: 30 },
            color: "bg-tang-green/20 hover:bg-tang-green/40",
            accentColor: "text-tang-green"
        },
        {
            id: "xixiang",
            name: "西厢房",
            icon: <Home className="w-6 h-6" />,
            shortDesc: "西侧配房·书房琴室",
            fullDescription: "西厢房与东厢房对称布局，但功能定位不同。西方属金，主收敛，适合设置书房、琴室等需要静心思考的文化空间。",
            dimensions: "面阔三间（约12米），进深一间半（约6米），带观景平台",
            historicalContext: "唐代文人雅士崇尚'琴棋书画'，西厢房常设琴台、书案，成为宅邸中的文化精神中心。白居易履道里宅邸即以西院为书斋。",
            usage: "主人书房、琴室弹奏、茶道品鉴、诗词创作、友人雅集",
            architecturalFeatures: ["开放式格扇门窗", "临庭观景平台", "内置书架壁橱", "古琴专用琴台", "文房四宝陈列"],
            relatedPoem: {
                title: "竹里馆",
                lines: ["独坐幽篁里，弹琴复长啸。", "深林人不知，明月来相照。"]
            },
            position: { x: 65, y: 35, width: 25, height: 30 },
            color: "bg-tang-ochre/20 hover:bg-tang-ochre/40",
            accentColor: "text-tang-ochre"
        },
        {
            id: "huilang",
            name: "回廊",
            icon: <ArrowRightLeft className="w-6 h-6" />,
            shortDesc: "串联各建筑的走廊",
            fullDescription: "回廊环绕庭院四周，连接前堂、后寝、东西厢房，形成完整的交通网络。雨天可通行无阻，晴天可遮阳纳凉，是宅邸中不可或缺的过渡空间。",
            dimensions: "宽约1.5米，总长约60米，环绕整个庭院",
            historicalContext: "唐代园林建筑讲究'步移景异'，回廊不仅是通道，更是观赏庭院四季变化的最佳路径。杜牧诗中'廊腰缦回'即描绘此景。",
            usage: "连接各建筑、雨天通行、遮阳避雨、观赏庭院景色、散步休憩、展示字画",
            architecturalFeatures: ["木制栏杆扶手", "美人靠座椅", "悬挂灯笼照明", "廊柱刻对联", "地面铺青砖"],
            relatedPoem: {
                title: "阿房宫赋",
                lines: ["廊腰缦回，檐牙高啄。", "各抱地势，钩心斗角。"]
            },
            position: { x: 30, y: 30, width: 40, height: 40 },
            color: "bg-tang-black/10 hover:bg-tang-black/20",
            accentColor: "text-tang-black"
        }
    ];

    const selectedData = zones.find(z => z.id === selectedZone);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-8"
        >
            {/* 标题区 */}
            <div className="relative mb-6">
                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                    <h2 className="text-2xl font-serif text-tang-red whitespace-nowrap flex items-center gap-2">
                        <Home className="w-6 h-6" />
                        四合院布局探索
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                </div>
                <p className="text-center text-sm text-tang-black/60 mt-2">
                    点击不同区域，了解唐代宅邸的空间布局
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 左侧：四合院平面图 */}
                <div className="lg:col-span-2">
                    <div className="relative aspect-square bg-tang-white/90 backdrop-blur-sm border-2 border-tang-ochre/30 rounded-lg overflow-hidden p-4">
                        {/* 庭院中心 */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-1/3 h-1/3 bg-tang-ochre/5 rounded-lg border border-tang-ochre/20 flex items-center justify-center">
                                <span className="text-xs text-tang-black/40 font-serif">庭院</span>
                            </div>
                        </div>

                        {/* 可点击区域 */}
                        {zones.map((zone) => (
                            <motion.button
                                key={zone.id}
                                onClick={() => setSelectedZone(zone.id)}
                                className={`absolute rounded-lg 
                                    flex flex-col items-center justify-center cursor-pointer
                                    transition-all duration-300 group
                                    ${selectedZone === zone.id
                                        ? `${zone.color.replace('hover:', '')} border-4 border-tang-red shadow-xl scale-105 z-20`
                                        : `${zone.color} border-2 border-tang-ochre/30 z-10`
                                    }`}
                                style={{
                                    left: `${zone.position.x}%`,
                                    top: `${zone.position.y}%`,
                                    width: `${zone.position.width}%`,
                                    height: `${zone.position.height}%`,
                                }}
                                whileHover={{ scale: 1.08, zIndex: 30 }}
                                whileTap={{ scale: 0.95 }}
                                title={zone.shortDesc}
                            >
                                {/* 选中状态指示器 */}
                                {selectedZone === zone.id && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -top-2 -right-2 w-6 h-6 bg-tang-red rounded-full flex items-center justify-center shadow-md"
                                    >
                                        <Check className="h-3.5 w-3.5 text-white" />
                                    </motion.div>
                                )}

                                <div className={`${selectedZone === zone.id ? 'text-tang-red' : 'text-tang-ochre'} group-hover:text-tang-red transition-colors`}>
                                    {zone.icon}
                                </div>
                                <span className={`text-xs font-serif mt-1 transition-colors px-1 py-0.5 rounded
                                    ${selectedZone === zone.id
                                        ? 'text-tang-red font-medium bg-white/80'
                                        : 'text-tang-black/70 group-hover:text-tang-red'
                                    }`}>
                                    {zone.name}
                                </span>
                            </motion.button>
                        ))}

                        {/* 选中提示 */}
                        <AnimatePresence>
                            {selectedZone && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm 
                                        border-2 border-tang-red/30 rounded-lg p-3 shadow-lg"
                                >
                                    <p className="text-sm font-serif text-tang-red font-medium">
                                        已选择：{selectedData?.name}
                                    </p>
                                    <p className="text-xs text-tang-black/60 mt-1">
                                        查看右侧详细信息
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* 右侧：详细信息面板 */}
                <div className="lg:col-span-1">
                    <AnimatePresence mode="wait">
                        {selectedData ? (
                            <motion.div
                                key={selectedData.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="bg-tang-white/90 backdrop-blur-sm border-2 border-tang-ochre/30 
                                    rounded-lg p-6 h-full"
                            >
                                <div className="flex items-center gap-3 mb-4 pb-3 border-b-2 border-tang-ochre/20">
                                    <div className={`w-14 h-14 rounded-full bg-gradient-to-br from-tang-ochre/20 to-tang-ochre/5 flex items-center justify-center ${selectedData.accentColor}`}>
                                        {selectedData.icon}
                                    </div>
                                    <div>
                                        <h3 className={`text-xl font-serif ${selectedData.accentColor} font-medium`}>
                                            {selectedData.name}
                                        </h3>
                                        <p className="text-xs text-tang-black/50 mt-0.5">{selectedData.shortDesc}</p>
                                    </div>
                                </div>

                                {/* 完整描述 */}
                                <div className="mb-4">
                                    <p className="text-sm text-tang-black/80 leading-relaxed">
                                        {selectedData.fullDescription}
                                    </p>
                                </div>

                                {/* 建筑尺寸 */}
                                <div className="mb-4 p-3 bg-tang-ochre/5 rounded-lg border border-tang-ochre/20">
                                    <h4 className="text-xs font-serif text-tang-ochre font-medium mb-2 flex items-center gap-2">
                                        <Ruler className="w-3.5 h-3.5" />
                                        建筑规格
                                    </h4>
                                    <p className="text-xs text-tang-black/70">{selectedData.dimensions}</p>
                                </div>

                                {/* 历史背景 */}
                                <div className="mb-4">
                                    <h4 className="text-xs font-serif text-tang-ochre font-medium mb-2 flex items-center gap-2">
                                        <BookOpen className="w-3.5 h-3.5" />
                                        历史文化
                                    </h4>
                                    <p className="text-xs text-tang-black/70 leading-relaxed">
                                        {selectedData.historicalContext}
                                    </p>
                                </div>

                                {/* 使用场景 */}
                                <div className="mb-4">
                                    <h4 className="text-xs font-serif text-tang-ochre font-medium mb-2">使用场景</h4>
                                    <p className="text-xs text-tang-black/70 leading-relaxed">
                                        {selectedData.usage}
                                    </p>
                                </div>

                                {/* 建筑特色 */}
                                <div className="mb-4">
                                    <h4 className="text-xs font-serif text-tang-ochre font-medium mb-2">建筑特色</h4>
                                    <ul className="space-y-1.5">
                                        {selectedData.architecturalFeatures.map((feature, index) => (
                                            <li key={index} className="text-xs text-tang-black/70 flex items-start gap-2">
                                                <span className="text-tang-red mt-0.5 text-[10px]">◆</span>
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* 相关诗词 */}
                                {selectedData.relatedPoem && (
                                    <div className="mt-4 pt-4 border-t border-tang-ochre/20">
                                        <h4 className="text-xs font-serif text-tang-ochre font-medium mb-2 flex items-center gap-2">
                                            <Quote className="w-3.5 h-3.5" />
                                            相关诗作
                                        </h4>
                                        <div className="bg-gradient-to-r from-tang-ochre/5 to-transparent rounded-lg p-3 border-l-2 border-tang-ochre/30">
                                            <p className="text-xs font-serif text-tang-black/80 mb-2 italic">
                                                《{selectedData.relatedPoem.title}》
                                            </p>
                                            {selectedData.relatedPoem.lines.map((line, idx) => (
                                                <p key={idx} className="text-xs font-serif text-tang-black/60 italic leading-relaxed">
                                                    {line}
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="mt-6 pt-4 border-t border-tang-ochre/20">
                                    <button
                                        onClick={() => setSelectedZone(null)}
                                        className="text-xs text-tang-black/50 hover:text-tang-red transition-colors flex items-center gap-1"
                                    >
                                        ← 清除选择，重新探索
                                    </button>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="default"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="bg-tang-white/90 backdrop-blur-sm border-2 border-tang-ochre/30 
                                    rounded-lg p-6 h-full flex flex-col items-center justify-center text-center"
                            >
                                <Home className="w-16 h-16 text-tang-ochre/30 mb-4" />
                                <h3 className="text-lg font-serif text-tang-black/50 mb-2">
                                    探索四合院
                                </h3>
                                <p className="text-sm text-tang-black/40">
                                    点击左侧平面图的各个区域<br />
                                    查看详细说明
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
}
