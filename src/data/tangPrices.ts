// 唐代物价数据 - 按时期分类
export interface TangPrice {
    id: string;
    category: 'material' | 'labor' | 'food' | 'housing';
    item: string;
    price: string;
    unit: string;
    description: string;
    note?: string;
}

export interface PeriodPrices {
    period: string;
    year: string;
    prices: TangPrice[];
    buildingCostEstimate?: {
        title: string;
        estimate: string;
        breakdown: string[];
    };
}

export const tangPricesData: Record<string, PeriodPrices> = {
    // 元和六年 (811年) - 官式建筑时期
    guanshi: {
        period: "元和六年",
        year: "811年",
        prices: [
            {
                id: "glazed-tile",
                category: "material",
                item: "琉璃瓦",
                price: "50-80",
                unit: "文/片",
                description: "黄绿琉璃瓦，官式建筑专用",
                note: "黄色专供皇家，绿色用于官署"
            },
            {
                id: "dougong",
                category: "material",
                item: "斗拱构件",
                price: "200-500",
                unit: "文/组",
                description: "五铺作或七铺作斗拱",
                note: "根据复杂程度定价"
            },
            {
                id: "vermilion-pillar",
                category: "material",
                item: "朱红立柱",
                price: "3000-5000",
                unit: "文/根",
                description: "楠木柱，直径60-80厘米",
                note: "含朱砂漆饰费用"
            },
            {
                id: "carpenter",
                category: "labor",
                item: "木匠工钱",
                price: "50-80",
                unit: "文/日",
                description: "熟练木匠日薪",
                note: "普通工匠约30-40文/日"
            },
            {
                id: "mason",
                category: "labor",
                item: "石匠工钱",
                price: "60-90",
                unit: "文/日",
                description: "石础雕刻工匠日薪",
                note: "精细雕刻价格更高"
            },
            {
                id: "rice",
                category: "food",
                item: "大米",
                price: "200-300",
                unit: "文/石",
                description: "一石约合现在59公斤",
                note: "丰年价格较低"
            },
            {
                id: "silk",
                category: "food",
                item: "绢帛",
                price: "800-1200",
                unit: "文/匹",
                description: "标准绢帛一匹",
                note: "可作为货币流通"
            },
            {
                id: "rent-low",
                category: "housing",
                item: "简陋茅屋月租",
                price: "500",
                unit: "文/月",
                description: "常乐坊庶民居所",
                note: "白居易初入长安时所租"
            },
            {
                id: "rent-medium",
                category: "housing",
                item: "普通宅院月租",
                price: "2000-3000",
                unit: "文/月",
                description: "中等官员宅邸",
                note: "含小庭院"
            }
        ],
        buildingCostEstimate: {
            title: "唐代官式建筑造价参考",
            estimate: "约5万-500万文",
            breakdown: [
                "小型官署：约5万-10万文",
                "中型殿堂：约50万-200万文",
                "大型宫殿（如含元殿）：约300万-500万文",
                "\u2022 含元殿建于662年，非元和年间",
                "\u2022 含元殿动用数万工匠，历时多年",
                "\u2022 材料需从全国各地运送，成本极高",
                "\u2022 唐代大型宫殿确切造价无史料记载",
                "本时期（811年）主要展示官式建筑特征"
            ]
        }
    },
    // 贞元十六年 (800年) - 民居住宅时期
    minju: {
        period: "贞元十六年",
        year: "800年",
        prices: [
            {
                id: "thatch",
                category: "material",
                item: "茅草",
                price: "5-10",
                unit: "文/捆",
                description: "用于屋顶覆盖",
                note: "需定期更换"
            },
            {
                id: "rammed-earth",
                category: "material",
                item: "夯土材料",
                price: "20-30",
                unit: "文/立方米",
                description: "黄土加石灰、碎陶",
                note: "就地取材成本低"
            },
            {
                id: "wood-simple",
                category: "material",
                item: "普通木材",
                price: "100-200",
                unit: "文/根",
                description: "松木或柏木梁柱",
                note: "直径20-30厘米"
            },
            {
                id: "bamboo-fence",
                category: "material",
                item: "竹篱",
                price: "50-100",
                unit: "文/丈",
                description: "庭院围合用",
                note: "约3.3米一丈"
            },
            {
                id: "simple-carpenter",
                category: "labor",
                item: "普通木匠",
                price: "30-40",
                unit: "文/日",
                description: "民居建造工匠",
                note: "技术较简单"
            },
            {
                id: "rice-cheap",
                category: "food",
                item: "糙米",
                price: "150-200",
                unit: "文/石",
                description: "普通百姓食用",
                note: "比精米便宜"
            },
            {
                id: "vegetable",
                category: "food",
                item: "蔬菜",
                price: "5-10",
                unit: "文/斤",
                description: "时令蔬菜",
                note: "自种可节省"
            },
            {
                id: "chicken",
                category: "food",
                item: "鸡",
                price: "30-50",
                unit: "文/只",
                description: "家养土鸡",
                note: "蛋白质来源"
            }
        ],
        buildingCostEstimate: {
            title: "常乐坊茅屋建造费用",
            estimate: "约5000-8000文",
            breakdown: [
                "茅草屋顶：约500文",
                "夯土墙体：约800文",
                "木构架：约2000文",
                "门窗制作：约500文",
                "人工费用：约1500文",
                "竹篱围墙：约300文"
            ]
        }
    },
    // 长庆元年 (821年) - 宅邸建筑时期
    zhaidi: {
        period: "长庆元年",
        year: "821年",
        prices: [
            {
                id: "blue-brick",
                category: "material",
                item: "青砖",
                price: "15-25",
                unit: "文/块",
                description: "宅邸墙体用",
                note: "比夯土更坚固"
            },
            {
                id: "gray-tile",
                category: "material",
                item: "青瓦",
                price: "8-15",
                unit: "文/片",
                description: "官员宅邸可用",
                note: "非琉璃瓦"
            },
            {
                id: "wood-carving",
                category: "material",
                item: "木雕构件",
                price: "500-1000",
                unit: "文/件",
                description: "梁枋雕花装饰",
                note: "卷草纹、宝相花"
            },
            {
                id: "stone-base",
                category: "material",
                item: "石础",
                price: "200-400",
                unit: "文/个",
                description: "覆盆式或鼓镜式",
                note: "雕刻莲瓣纹"
            },
            {
                id: "skilled-carpenter",
                category: "labor",
                item: "高级木匠",
                price: "80-120",
                unit: "文/日",
                description: "宅邸建造工匠",
                note: "技艺精湛"
            },
            {
                id: "garden-rock",
                category: "material",
                item: "太湖石",
                price: "1000-3000",
                unit: "文/块",
                description: "园林假山用",
                note: "根据形态定价"
            },
            {
                id: "house-buy",
                category: "housing",
                item: "新昌坊宅邸购买",
                price: "50万-80万",
                unit: "文",
                description: "中高级官员宅邸",
                note: "含四合院及花园"
            }
        ],
        buildingCostEstimate: {
            title: "新昌坊私宅建造费用",
            estimate: "约20万-30万文",
            breakdown: [
                "青砖灰瓦：约5万文",
                "木构架及斗拱：约6万文",
                "石础及地面：约3万文",
                "木雕彩绘：约2万文",
                "回廊连接：约2万文",
                "人工费用：约5万文"
            ]
        }
    },
    // 大和五年 (831年) - 园林建筑时期
    yuanlin: {
        period: "大和五年",
        year: "831年",
        prices: [
            {
                id: "taiku-stone",
                category: "material",
                item: "太湖石",
                price: "2000-5000",
                unit: "文/块",
                description: "园林叠山用",
                note: "精品价格更高"
            },
            {
                id: "bamboo",
                category: "material",
                item: "竹子",
                price: "20-50",
                unit: "文/竿",
                description: "园林种植",
                note: "象征君子品格"
            },
            {
                id: "lotus",
                category: "material",
                item: "荷花苗",
                price: "10-20",
                unit: "文/株",
                description: "池塘种植",
                note: "夏季观赏"
            },
            {
                id: "stone-bridge",
                category: "material",
                item: "石桥建造",
                price: "5万-10万",
                unit: "文/座",
                description: "单孔或三孔拱桥",
                note: "条石砌筑"
            },
            {
                id: "pavilion",
                category: "material",
                item: "亭榭建造",
                price: "3万-5万",
                unit: "文/座",
                description: "四角或六角攒尖顶",
                note: "临水而建"
            },
            {
                id: "water-system",
                category: "material",
                item: "水系工程",
                price: "10万-15万",
                unit: "文",
                description: "引水入园、池塘挖掘",
                note: "包括卵石铺底"
            },
            {
                id: "landscape-master",
                category: "labor",
                item: "园林设计师",
                price: "200-300",
                unit: "文/日",
                description: "专业造园师",
                note: "技艺稀缺"
            }
        ],
        buildingCostEstimate: {
            title: "履道里园林营造费用",
            estimate: "约50万-80万文",
            breakdown: [
                "水系工程：约12万文",
                "亭台水榭：约15万文",
                "石桥道路：约8万文",
                "假山叠石：约10万文",
                "植物配置：约3万文",
                "人工费用：约10万文"
            ]
        }
    }
};

// 辅助函数：获取特定时期的物价
export function getPeriodPrices(periodId: string): PeriodPrices | null {
    return tangPricesData[periodId] || null;
}

// 辅助函数：获取货币购买力说明
export function getPurchasingPowerInfo(): string[] {
    return [
        "1贯 = 1000文",
        "1石米 ≈ 200-300文（可养活1人1个月）",
        "1匹绢 ≈ 800-1200文（可作货币）",
        "普通工匠日薪 ≈ 30-50文",
        "熟练工匠日薪 ≈ 60-100文",
        "白居易左拾遗月薪 ≈ 25000文"
    ];
}
