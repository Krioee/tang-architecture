export interface TechDetail {
  title: string;
  description: string;
}


export interface QuizOption {
  id: string;
  text: string;
}

export interface UnlockContent {
  title: string;
  description: string;
  type: '3d-model' | 'diagram' | 'annotation';
}


export interface QuizQuestion {
  id: string; // 题目唯一ID
  question: string;
  options: QuizOption[];
  correctAnswer: string;
  correctFeedback: string;
  wrongFeedback: string;
  hint?: string;
  unlockContent?: UnlockContent;
}

export interface PreEntryQuizConfig {
  questions: QuizQuestion[];
}

export interface Building {
  id: string;
  title: string;
  type: string;
  period: string;
  location: string;
  level: string;
  area: string;
  structure: string;
  materials: string;
  features: string[];
  techDetails: TechDetail[];
  description: string;
  quizConfig?: PreEntryQuizConfig;
}

export const buildingsData: Record<string, Building> = {
  minju: {
    id: "minju",
    title: "常乐坊·东亭茅屋",
    type: "民居建筑",
    period: "贞元十六年 (800年)",
    location: "长安·常乐坊",
    level: "庶民居所",
    area: "约80平方米",
    structure: "抬梁式木构架",
    materials: "夯土墙、茅草顶、木柱",
    features: ["茅草覆顶,冬暖夏凉", "东亭小院,竹篱围合", "土坯墙体,就地取材"],
    techDetails: [
      { title: "夯土技术", description: "唐代夯土墙采用分层夯筑,每层厚约8-12厘米,以木杵反复夯实。常乐坊民居使用黄土掺入石灰、碎陶片增强强度。" },
      { title: "茅草屋顶", description: "茅草以厚层铺设于椽条之上,厚度达30厘米以上,具有良好的隔热防雨效果。每隔数年需更换一次。" },
      { title: "木构架体系", description: "采用简化的抬梁式结构,以两根主柱支撑横梁,上架椽条。结构简洁,用材节省,适合普通百姓建造。" },
    ],
    description: "白居易29岁进士及第后初入长安,居于常乐坊简陋茅屋。此时的建筑反映了唐代普通士人的居住状态。",

    quizConfig: {
      questions: [
        {
          id: "minju-rent",
          question: "吾初入长安，于常乐坊赁此宅。君猜猜，月租几何？",
          options: [
            { id: "300", text: "300文" },
            { id: "500", text: "500文" },
            { id: "1000", text: "1贯（1000文）" }
          ],
          correctAnswer: "500",
          correctFeedback: "然也！'俸钱四五万，月可奉晨昏。' 然初入仕时，俸薄如此，方知生计之艰。",
          wrongFeedback: "非也。实则月租五百文，占吾俸禄小半。请君入内，看吾如何'卧疾瘦居士，行歌狂老聃'于此间。",
          hint: "提示：白居易初入仕途，俸禄不高，但也不至于太过贫困。",
          unlockContent: {
            title: "唐代铜钱500文模型",
            description: "了解唐代货币购买力：500文可换米2石，或绢1匹",
            type: '3d-model'
          }
        },
        {
          id: "minju-thatch",
          question: "唐代律法规定，庶民不得使用瓦顶，只能用何种材料覆盖屋顶？",
          options: [
            { id: "straw", text: "茅草或树皮" },
            { id: "wood", text: "木板" },
            { id: "stone", text: "石板" }
          ],
          correctAnswer: "straw",
          correctFeedback: "正是！茅草屋顶虽简随，却冬暖夏凉，符合士人清雅之风。",
          wrongFeedback: "非也。唐代等级森严，瓦顶为官式建筑专用，庶民只能用茅草。",
          hint: "提示：想想'茅屋为秋风所破歌'中的描述。"
        },
        {
          id: "minju-structure",
          question: "常乐坊民居采用的木构架体系是？",
          options: [
            { id: "tailiang", text: "抬梁式" },
            { id: "chuandou", text: "穿斗式" },
            { id: "ganlan", text: "干栏式" }
          ],
          correctAnswer: "tailiang",
          correctFeedback: "慧眼！抬梁式结构简洁，用材节省，适合普通百姓建造。",
          wrongFeedback: "非也。穿斗式多见于南方，干栏式用于潮湿地区。长安民居多用抬梁式。",
          hint: "提示：这种结构以主柱支撑横梁，上架椽条。"
        },
        {
          id: "minju-wall",
          question: "唐代庶民建筑的墙体主要使用什么材料？",
          options: [
            { id: "brick", text: "青砖" },
            { id: "rammed-earth", text: "夯土" },
            { id: "stone", text: "石材" }
          ],
          correctAnswer: "rammed-earth",
          correctFeedback: "正是！夯土墙就地取材，成本低廉，冬暖夏凉。",
          wrongFeedback: "非也。青砖为官式建筑专用，石材多用于基础。庶民多用夯土。",
          hint: "提示：想想'茅屋为秋风所破歌'中描述的墙体。"
        },
        {
          id: "minju-courtyard",
          question: "常乐坊民居的小院通常用什么围合？",
          options: [
            { id: "wall", text: "高墙" },
            { id: "bamboo-fence", text: "竹篱" },
            { id: "hedge", text: "树篱" }
          ],
          correctAnswer: "bamboo-fence",
          correctFeedback: "然也！竹篱围合，简朴清雅，符合士人风范。",
          wrongFeedback: "非也。高墙为官宦人家所用，竹篱更符合士人清雅之风。",
          hint: "提示：白居易诗中提到过'东亭小院'的围合方式。"
        }
      ]
    }
  },
  guanshi: {
    id: "guanshi",
    title: "宫殿·含元殿",
    type: "官式建筑",
    period: "元和三年 (808年)",
    location: "长安·皇城",
    level: "官署衙门",
    area: "约2000平方米(官署院落)",
    structure: "殿堂式木构架",
    materials: "琉璃瓦、斗拱、朱柱、白墙",
    features: ["琉璃碧瓦,金碧辉煌", "层叠斗拱,气势恢宏", "朱红立柱,庄严肃穆"],
    techDetails: [
      { title: "斗拱结构", description: "唐代斗拱硕大雄健,出跳深远,是结构与装饰的完美结合。官署建筑常用五铺作或七铺作斗拱,承托深远的出檐。" },
      { title: "琉璃瓦工艺", description: "唐代琉璃瓦以铅釉为主,常见黄、绿二色。烧制温度约800-900℃,釉面光亮,色彩鲜艳,为官式建筑专用。" },
      { title: "殿堂式构架", description: "采用内外两圈柱网,内柱高于外柱,形成高大的殿堂空间。梁架用材硕大,榫卯精密,可跨越大面积空间。" },
    ],
    description: "白居易36岁任左拾遗,入朝为官,日常出入皇城官署。此时他亲身体验了唐代最高等级的官式建筑。",

    quizConfig: {
      questions: [
        {
          id: "guanshi-menji",
          question: "中书省门戟列队，彰显品级。吾任左拾遗时，官阶五品，门戟应为？",
          options: [
            { id: "6", text: "6戟" },
            { id: "8", text: "8戟" },
            { id: "10", text: "10戟" }
          ],
          correctAnswer: "10",
          correctFeedback: "慧眼如炬！朱门戟影，森森然也。入内一观，便知为何'紫垣星月，禁漏烟霞'。",
          wrongFeedback: "门戟之数，礼法所定。吾为五品，当列十戟。详情页中，有廊院规制图，一观便知。",
          hint: "提示：唐代官制，三品以上十二戟，五品十戟，七品八戟。",
          unlockContent: {
            title: "唐代门戟列阵示意图",
            description: "详细解读戟数、列队、礼仪制度",
            type: 'diagram'
          }
        },
        {
          id: "guanshi-dougong",
          question: "含元殿斗拱层叠，气势恢宏。唐代官式建筑常用的斗拱铺作是？",
          options: [
            { id: "3", text: "三铺作" },
            { id: "5-7", text: "五铺作或七铺作" },
            { id: "9", text: "九铺作" }
          ],
          correctAnswer: "5-7",
          correctFeedback: "正是！五铺作或七铺作斗拱，承托深远出檐，结构与装饰完美结合。",
          wrongFeedback: "非也。三铺作太简，九铺作过繁。官式建筑常用五至七铺作。",
          hint: "提示：想想斗拱的层数和复杂程度。"
        },
        {
          id: "guanshi-tiles",
          question: "唐代官式建筑专用的琉璃瓦，常见哪两种颜色？",
          options: [
            { id: "red-green", text: "红色和绿色" },
            { id: "yellow-green", text: "黄色和绿色" },
            { id: "blue-white", text: "蓝色和白色" }
          ],
          correctAnswer: "yellow-green",
          correctFeedback: "然也！黄绿琉璃瓦，釉面光亮，色彩鲜艳，彰显皇家气派。",
          wrongFeedback: "非也。唐代琉璃瓦以铅釉为主，常见黄、绿二色，烧制温度约800-900℃。",
          hint: "提示：想想故宫的颜色。"
        },
        {
          id: "guanshi-pillars",
          question: "含元殿的立柱涂成什么颜色？",
          options: [
            { id: "black", text: "黑色" },
            { id: "vermilion", text: "朱红色" },
            { id: "white", text: "白色" }
          ],
          correctAnswer: "vermilion",
          correctFeedback: "正是！朱红立柱，庄严肃穆，彰显皇家威严。",
          wrongFeedback: "非也。唐代宫殿立柱多用朱红色，象征权威与尊贵。",
          hint: "提示：这种颜色在中国传统建筑中非常常见。"
        },
        {
          id: "guanshi-symmetry",
          question: "唐代官式建筑的布局特点是？",
          options: [
            { id: "asymmetric", text: "不对称" },
            { id: "axial-symmetry", text: "中轴对称" },
            { id: "circular", text: "圆形布局" }
          ],
          correctAnswer: "axial-symmetry",
          correctFeedback: "慧眼！中轴对称，等级分明，体现礼制秩序。",
          wrongFeedback: "非也。唐代官式建筑严格遵循中轴对称原则，主次分明。",
          hint: "提示：想想紫禁城的布局。"
        }
      ]
    }
  },
  zhaidi: {
    id: "zhaidi",
    title: "新昌坊·私宅庭院",
    type: "宅邸建筑",
    period: "长庆元年 (821年)",
    location: "长安·新昌坊",
    level: "中高级官员宅邸",
    area: "约500平方米",
    structure: "厅堂式木构架",
    materials: "青砖、灰瓦、木雕、石础",
    features: ["四合院落,前堂后寝", "回廊连院,雨天不湿", "照壁影壁,风水讲究"],
    techDetails: [
      { title: "四合院布局", description: "唐代宅邸沿中轴线布局,前为门厅,中为正堂,后为内寝。东西厢房对称分布,回廊相连,形成完整的院落空间。" },
      { title: "回廊结构", description: "回廊以木柱支撑,上覆瓦顶,连接各建筑单体。既是交通空间,也是观景赏园的场所,体现唐代建筑的空间艺术。" },
      { title: "石础与木雕", description: "柱础多为覆盆式或鼓镜式,雕刻莲瓣纹。梁枋之上常有彩绘或浅浮雕,题材以卷草纹、宝相花为主。" },
    ],
    description: "白居易50岁经历宦海沉浮后,在长安新昌坊购置宅邸。这座私宅体现了唐代中上层官员的居住品位。",

    quizConfig: {
      questions: [
        {
          id: "zhaidi-borrowed-scenery",
          question: "吾于此宅营建园林，最得意一处'借景'：将院外慈恩寺塔之影，借入院中池塘。君猜，观此景最佳之位？",
          options: [
            { id: "east", text: "池东之亭" },
            { id: "west", text: "池西之亭" },
            { id: "north", text: "池北之亭" }
          ],
          correctAnswer: "west",
          correctFeedback: "真知我者！'竹院新晴夜，松窗未卧时'，正是于此西亭，见塔影入池，天地入怀。",
          wrongFeedback: "借景之妙，在于因势利导。慈恩寺在坊西，故于池西亭中，夕照塔影，方为至美。请入园中，吾为君细说。",
          hint: "提示：慈恩寺在新昌坊的哪个方向？",
          unlockContent: {
            title: "借景原理动态示意图",
            description: "光线动画演示塔影如何在不同时间落入池中",
            type: 'diagram'
          }
        },
        {
          id: "zhaidi-courtyard",
          question: "唐代宅邸的典型布局是？",
          options: [
            { id: "siheyuan", text: "四合院" },
            { id: "yikejin", text: "一颗印" },
            { id: "tulou", text: "土楼" }
          ],
          correctAnswer: "siheyuan",
          correctFeedback: "正是！四合院布局，前堂后寝，回廊相连，雨天行走衣不沾湿。",
          wrongFeedback: "非也。一颗印见于云南，土楼为福建特色。长安宅邸多为四合院。",
          hint: "提示：这种布局沿中轴线对称分布。"
        },
        {
          id: "zhaidi-corridor",
          question: "宅邸中的回廊有何作用？",
          options: [
            { id: "decoration", text: "仅装饰用" },
            { id: "connection", text: "连接各建筑，雨天不湿" },
            { id: "storage", text: "储物空间" }
          ],
          correctAnswer: "connection",
          correctFeedback: "然也！回廊既是交通空间，也是观景赏园的场所，体现唐代建筑的空间艺术。",
          wrongFeedback: "非也。回廊以木柱支撑，上覆瓦顶，连接各建筑单体，实用且美观。",
          hint: "提示：想想下雨天如何在宅邸中行走。"
        },
        {
          id: "zhaidi-roof",
          question: "新昌坊宅邸的屋顶使用什么材料？",
          options: [
            { id: "thatch", text: "茅草" },
            { id: "tiles", text: "青瓦" },
            { id: "wood", text: "木板" }
          ],
          correctAnswer: "tiles",
          correctFeedback: "正是！官员宅邸可用青瓦，比庶民的茅草屋顶更加坚固耐用。",
          wrongFeedback: "非也。白居易此时已是官员，宅邸可用青瓦，而非庶民的茅草。",
          hint: "提示：白居易此时已不是庶民身份。"
        },
        {
          id: "zhaidi-garden",
          question: "唐代宅邸园林中常见的植物是？",
          options: [
            { id: "pine-bamboo", text: "松竹" },
            { id: "rose", text: "玫瑰" },
            { id: "cactus", text: "仙人掌" }
          ],
          correctAnswer: "pine-bamboo",
          correctFeedback: "然也！松竹象征君子品格，是文人园林的标配。",
          wrongFeedback: "非也。玫瑰和仙人掌非唐代中原常见植物。松竹才是文人最爱。",
          hint: "提示：想想'岁寒三友'。"
        }
      ]
    }
  },
  yuanlin: {
    id: "yuanlin",
    title: "履道里·水景园林",
    type: "园林建筑",
    period: "大和五年 (831年)",
    location: "洛阳·履道里",
    level: "私家园林",
    area: "约十七亩(约11000平方米)",
    structure: "园林式自由布局",
    materials: "太湖石、竹木、水系、亭榭",
    features: ["引水入园,池塘映月", "竹林幽径,曲径通幽", "亭台水榭,临水而建"],
    techDetails: [
      { title: "水系设计", description: "引洛河支流入园,形成蜿蜒水系。池塘深约1.5米,以夯土和卵石铺底,岸边以太湖石叠砌,自然天成。" },
      { title: "石桥结构", description: "园内石桥多为单孔或三孔拱桥,以条石砌筑,桥面平坦。小桥则以木板铺设,轻盈灵动,与水景相映成趣。" },
      { title: "亭榭建筑", description: "亭为四角或六角攒尖顶,立于水边或高处。榭为临水建筑,一半架于水上,底部以石柱支撑,是观鱼赏荷的绝佳场所。" },
    ],
    description: "白居易65岁后定居洛阳履道里,营造水景园林,过着「中隐」生活。这座园林是唐代文人园林的杰出代表。",

    quizConfig: {
      questions: [
        {
          id: "yuanlin-lotus-stone",
          question: "吾履道里宅中，池边铺地卵石，排列并非杂乱。其纹样暗合？",
          options: [
            { id: "wave", text: "水波纹" },
            { id: "lotus", text: "莲花纹" },
            { id: "turtle", text: "龟背纹" }
          ],
          correctAnswer: "lotus",
          correctFeedback: "善哉！一沙一世界，一石一莲花。于此微末之处，可见吾心向佛。",
          wrongFeedback: "池边铺地，亦见匠心。莲花纹样，喻示心向净土。待入此园，步步生莲，愿君细品。",
          hint: "提示：白居易晚年向佛，想想他可能喜欢什么纹样。",
          unlockContent: {
            title: "铺地卵石纹样特写与释义图",
            description: "展示莲花纹的象征，对比其他唐代常见铺地纹样",
            type: 'annotation'
          }
        },
        {
          id: "yuanlin-water",
          question: "履道里园林的水系来源于？",
          options: [
            { id: "well", text: "井水" },
            { id: "luohe", text: "洛河支流" },
            { id: "rain", text: "雨水收集" }
          ],
          correctAnswer: "luohe",
          correctFeedback: "正是！引洛河支流入园，形成蜿蜒水系，池塘深约1.5米，自然天成。",
          wrongFeedback: "非也。履道里在洛阳，引洛河支流入园，水系蜿蜒，景色宜人。",
          hint: "提示：履道里位于哪个城市？附近有什么河流？"
        },
        {
          id: "yuanlin-pavilion",
          question: "园林中的'榭'是指何种建筑？",
          options: [
            { id: "high", text: "高楼" },
            { id: "waterside", text: "临水建筑，一半架于水上" },
            { id: "underground", text: "地下室" }
          ],
          correctAnswer: "waterside",
          correctFeedback: "然也！榭为临水建筑，底部以石柱支撑，是观鱼赏荷的绝佳场所。",
          wrongFeedback: "非也。榭乃临水而建，一半架于水上，轻盈灵动，与水景相映成趣。",
          hint: "提示：想想'水榭'这个词。"
        },
        {
          id: "yuanlin-rockery",
          question: "唐代文人园林中常设置什么景观来模拟自然山水？",
          options: [
            { id: "fountain", text: "喷泉" },
            { id: "rockery", text: "假山" },
            { id: "statue", text: "雕像" }
          ],
          correctAnswer: "rockery",
          correctFeedback: "正是！假山叠石，模拟自然山水，体现'小中见大'的造园理念。",
          wrongFeedback: "非也。喷泉和雕像非唐代园林特色。假山才是文人园林的精髓。",
          hint: "提示：这种景观用石头堆叠而成。"
        },
        {
          id: "yuanlin-bridge",
          question: "履道里园林中的桥梁多为何种形式？",
          options: [
            { id: "arch", text: "拱桥" },
            { id: "flat", text: "平桥" },
            { id: "suspension", text: "吊桥" }
          ],
          correctAnswer: "flat",
          correctFeedback: "然也！平桥简洁雅致，与文人园林的清雅风格相符。",
          wrongFeedback: "非也。拱桥多见于北方皇家园林，吊桥用于险要之地。文人园林多用平桥。",
          hint: "提示：白居易追求简朴自然的风格。"
        }
      ]
    }
  },
  // ===== 新增：唐代皇宫宫殿 =====
  hanyuandian: {
    id: "hanyuandian",
    title: "含元殿",
    type: "朝政大殿",
    period: "唐高宗龙朔二年 (662年)",
    location: "大明宫南端",
    level: "皇家宫殿",
    area: "约1000平方米(殿基)",
    structure: "重檐庑殿顶,三层台基",
    materials: "琉璃瓦、汉白玉、朱柱、斗拱",
    features: ["重檐庑殿顶,等级最高", "三层台基,气势恢宏", "龙尾道斜出,庄严壮观", "面阔11间,进深4间"],
    techDetails: [
      { title: "重檐庑殿顶", description: "中国古代建筑最高等级的屋顶形式,由上下两层屋檐组成,四面斜坡,庄重威严。仅用于皇家重要建筑。" },
      { title: "三层台基", description: "含元殿建于三层汉白玉台基之上,总高度约15米。台基逐层收分,稳固且美观,彰显皇权威严。" },
      { title: "龙尾道", description: "从殿前广场斜向延伸至殿门的坡道,两侧有栏杆,形如龙尾,故称龙尾道。是皇帝登殿的专用通道。" },
    ],
    description: "含元殿是大明宫的正殿,也是唐代最宏伟的宫殿建筑。每逢元旦、冬至等重大节日,皇帝在此接受百官朝贺,场面极其壮观。",
  },
  xuanzhengdian: {
    id: "xuanzhengdian",
    title: "宣政殿",
    type: "朝政大殿",
    period: "唐太宗贞观八年 (634年)",
    location: "大明宫中部",
    level: "皇家宫殿",
    area: "约800平方米",
    structure: "单檐庑殿顶,月台宽阔",
    materials: "琉璃瓦、青石、朱柱、斗拱",
    features: ["皇帝日常听政之所", "单檐庑殿顶,庄重大方", "宽阔月台,对称布局", "东西有门,通达两側"],
    techDetails: [
      { title: "单檐庑殿顶", description: "比含元殿的重檐低一个等级,但仍属高等级屋顶。单层屋檐,四面斜坡,结构简洁而庄重。" },
      { title: "月台设计", description: "殿前设有宽阔的月台(平台),供官员站立奏事。月台以青石铺就,四周有栏杆围绕。" },
      { title: "空间布局", description: "宣政殿位于大明宫中轴线上,前有含元殿,后有紫宸殿,形成'前三殿'格局,体现礼制秩序。" },
    ],
    description: "宣政殿是皇帝日常处理政务的场所,白居易任左拾遗时,每日清晨都要到此参加早朝,聆听皇帝议政。",
  },
  zichendian: {
    id: "zichendian",
    title: "紫宸殿",
    type: "内朝正殿",
    period: "唐玄宗开元年间 (713-741年)",
    location: "大明宫北部",
    level: "皇家宫殿",
    area: "约600平方米",
    structure: "歇山顶,内廷风格",
    materials: "琉璃瓦、木材、彩绘",
    features: ["内朝正殿,私密性强", "歇山顶式,灵活多变", "装饰精美,彩绘丰富", "靠近寝宫,便于召见"],
    techDetails: [
      { title: "歇山顶", description: "由一条正脊、四条垂脊和四条戗脊组成,造型优美,灵活性高。常用于内廷建筑,既有威严又不失雅致。" },
      { title: "彩绘装饰", description: "紫宸殿内部彩绘丰富,梁枋上绘有龙凤、云纹、花卉等图案,色彩鲜艳,工艺精湛。" },
      { title: "内廷布局", description: "位于大明宫北部内廷区,靠近皇帝寝宫,便于皇帝随时召见大臣议事,具有较强的私密性。" },
    ],
    description: "紫宸殿是大明宫内朝的正殿,皇帝常在此召见亲近大臣,商议机密要务。相比外朝的含元殿、宣政殿,这里更加私密。",
  },
  xingqinggong: {
    id: "xingqinggong",
    title: "兴庆宫",
    type: "园林宫殿",
    period: "唐玄宗开元二年 (714年)",
    location: "长安城东部",
    level: "皇家离宫",
    area: "约2000亩(约133公顷)",
    structure: "宫殿园林结合",
    materials: "琉璃瓦、湖水、花木、奇石",
    features: ["宫殿与园林完美结合", "龙池为中心,景色秀丽", "花萼相辉楼,歌舞升平", "沉香亭畔,李白赋诗"],
    techDetails: [
      { title: "龙池景观", description: "兴庆宫以龙池(人工湖)为中心,周围环绕宫殿亭台。湖面开阔,波光粼粼,是唐代最大的皇家园林湖泊之一。" },
      { title: "花萼相辉楼", description: "兴庆宫标志性建筑,高达数十米,可俯瞰整个园林。唐玄宗常在此举办宴会,欣赏歌舞表演。" },
      { title: "沉香亭", description: "位于龙池畔的小亭,因用沉香木建造而得名。李白曾在此奉诏作《清平调》三首,留下'云想衣裳花想容'的名句。" },
    ],
    description: "兴庆宫是唐玄宗的离宫,也是他与杨贵妃爱情故事的主要舞台。这里宫殿华丽,园林秀美,见证了盛唐的繁华与浪漫。",
  },

  feishuangdian: {
    id: "feishuangdian",
    title: "飞霜殿",
    type: "寝宫",
    period: "唐玄宗天宝年间",
    location: "华清宫",
    level: "皇家寝宫",
    area: "约500平方米",
    structure: "单檐歇山顶",
    materials: "琉璃瓦、汉白玉、楠木",
    features: ["温泉环绕", "冬季避寒", "帝王寝宫", "精美雕刻"],
    techDetails: [
      { title: "温泉系统", description: "飞霜殿建于华清池温泉之上,殿内有引温泉水入室的管道系统,冬季温暖如春,是唐玄宗与杨贵妃冬季避寒之所。" },
      { title: "建筑结构", description: "采用单檐歇山顶设计,屋顶覆盖绿色琉璃瓦,象征生机与活力。殿内梁柱多用楠木,雕刻精美花纹。" },
      { title: "装饰艺术", description: "殿内墙壁绘有山水花鸟壁画,地面铺设汉白玉石板,门窗雕刻龙凤图案,尽显皇家气派。" },
    ],
    description: "飞霜殿是华清宫中的重要寝宫,因冬季霜雪不落而得名。唐玄宗与杨贵妃常在此沐浴温泉,度过寒冷的冬日。",
  },

  changshengdian: {
    id: "changshengdian",
    title: "长生殿",
    type: "祭祀殿",
    period: "唐玄宗天宝年间",
    location: "华清宫",
    level: "皇家祭祀殿",
    area: "约800平方米",
    structure: "重檐歇山顶",
    materials: "琉璃瓦、金砖、紫檀木",
    features: ["七夕盟誓", "祭祀场所", "爱情见证", "宏伟壮观"],
    techDetails: [
      { title: "历史典故", description: "长生殿最著名的典故是'七月七日长生殿,夜半无人私语时'。唐玄宗与杨贵妃在此七夕盟誓,愿生生世世为夫妻。" },
      { title: "建筑特色", description: "采用重檐歇山顶设计,比一般殿堂更为庄重。殿内供奉道教神像,是皇家祭祀和祈福的场所。" },
      { title: "文化内涵", description: "长生殿不仅是建筑,更是爱情的象征。白居易《长恨歌》中的描写,使其成为中国文学史上最著名的爱情圣地之一。" },
    ],
    description: "长生殿是华清宫中最为著名的建筑,因唐玄宗与杨贵妃的七夕盟誓而闻名于世。这里是爱情与誓言的见证,承载着千古传颂的浪漫故事。",
  },

  xingqinggonglongchi: {
    id: "xingqinggonglongchi",
    title: "兴庆宫龙池",
    type: "皇家园林湖泊",
    period: "唐玄宗开元年间",
    location: "兴庆宫内",
    level: "皇家景观",
    area: "约18公顷",
    structure: "人工湖泊",
    materials: "湖水、亭台、花木、奇石",
    features: ["兴庆宫中心景观", "湖面开阔", "环绕宫殿", "李白赋诗处"],
    techDetails: [
      { title: "龙池概况", description: "龙池是兴庆宫的核心景观,为人工开挖的大型湖泊,面积约18公顷。湖面碧波荡漾,周围环绕花萼相辉楼、沉香亭等著名建筑。" },
      { title: "景观设计", description: "龙池采用自然式布局,湖岸曲折多变,种植荷花、垂柳等植物。湖中设有小岛,岛上建亭,形成'一池三山'的传统园林格局。" },
      { title: "文化意义", description: "龙池畔的沉香亭是李白奉诏作《清平调》的地方,'云想衣裳花想容,春风拂槛露华浓'即在此诞生。龙池见证了盛唐的文化繁荣。" },
    ],
    description: "兴庆宫龙池是唐代最大的皇家园林湖泊之一,湖面开阔,景色秀丽。这里不仅是休闲游览的场所,更是文人墨客吟诗作赋的圣地,承载着盛唐的文化记忆。",
  },

  jiulongqiao: {
    id: "jiulongqiao",
    title: "九龙桥",
    type: "园林桥梁",
    period: "唐代",
    location: "华清宫",
    level: "皇家桥梁",
    area: "长约50米",
    structure: "石拱桥",
    materials: "青石、汉白玉",
    features: ["九孔石拱", "雕刻精美", "连接两岸", "景观节点"],
    techDetails: [
      { title: "桥梁结构", description: "九龙桥为九孔石拱桥,桥身由青石砌成,栏杆采用汉白玉雕刻。九个桥洞象征九龙,寓意吉祥。桥面平缓,便于车马通行。" },
      { title: "雕刻艺术", description: "桥栏板上雕刻有龙纹、云纹、莲花等传统图案,工艺精湛。桥头设有石雕龙头,喷水入池,形成动态景观。" },
      { title: "园林作用", description: "九龙桥横跨温泉水系,连接华清宫的东西两岸。它不仅是交通设施,更是重要的景观节点,从桥上可俯瞰整个华清池美景。" },
    ],
    description: "九龙桥是华清宫中的重要桥梁建筑,九孔石拱设计独特,雕刻精美绝伦。它横跨温泉之上,连接宫苑两岸,既是实用建筑,也是艺术珍品,展现了唐代桥梁建筑的高超技艺。",
  },
};

export interface TimelineItem {
  period: string;
  age: string;
  year: string;
  event: string;
  buildingId: string;
  description: string;
}

export const baiJuyiTimeline: TimelineItem[] = [
  {
    period: "贞元·常乐坊",
    age: "29岁",
    year: "800年",
    event: "进士及第,初入长安",
    buildingId: "minju",
    description: "白居易科举中第,初到长安,居于常乐坊简陋茅屋。虽居陋室,却怀壮志,开始了他的政治生涯。",
  },
  {
    period: "元和·皇城",
    age: "36岁",
    year: "808年",
    event: "任左拾遗,直言进谏",
    buildingId: "guanshi",
    description: "白居易官至左拾遗,日常出入皇城。他以诗为谏,写下大量新乐府诗,关注民生疾苦。",
  },
  {
    period: "长庆·新昌坊",
    age: "50岁",
    year: "821年",
    event: "宦海沉浮,购宅安居",
    buildingId: "zhaidi",
    description: "经历被贬江州等挫折后,白居易回到长安,在新昌坊购置宅邸,开始追求安稳的生活。",
  },
  {
    period: "大和·履道里",
    age: "65岁+",
    year: "831年",
    event: "归隐洛阳,营园造林",
    buildingId: "yuanlin",
    description: "白居易晚年定居洛阳,在履道里营造园林,与诗酒为伴,实践他的'中隐'理想。",
  },
];

export const presetQuestions: Record<string, string[]> = {
  minju: [
    "唐代普通百姓的房屋是什么样的?",
    "茅草屋顶是如何建造的?",
    "白居易初到长安时住在哪里?",
  ],

  'minju-茅檐构造': [
    "为什么唐代平民只能用茅草屋顶?",
    "茅檐的构造有什么技术要点?",
    "茅草屋顶如何防水和保温?",
  ],
  'minju-里坊庭院': [
    "唐代里坊制的布局是怎样的?",
    "民居庭院的面积有多大?",
    "里坊的门什么时候开闭?",
  ],
  'minju-素木夯土': [
    "夯土墙是如何建造的?",
    "为什么不加漆饰可以节省成本?",
    "唐代文人为什么推崇素材审美?",
  ],
  'minju-坊市制度': [
    "长安城108个里坊是如何分布的?",
    "不同等级的宅邸面积有什么区别?",
    "台阶数量如何反映社会等级?",
  ],

  'zhaidi-foundation': [
    "唐代地基夯实的具体工艺是什么?",
    "夯土材料为什么要加入石灰和碎砖?",
    "地基需要多长时间才能完全干燥?",
  ],
  'zhaidi-pillars': [
    "唐代宅邸的柱子用什么木材?",
    "柱础的样式有哪些种类?",
    "榫卯连接为什么比铁钉更稳固?",
  ],
  'zhaidi-beams': [
    "斗拱在建筑中起什么作用?",
    "上梁仪式有哪些传统习俗?",
    "梁架上的彩绘有什么寓意?",
  ],
  'zhaidi-completion': [
    "四合院的布局有什么讲究?",
    "回廊的设计有什么好处?",
    "唐代宅邸的园林如何配置?",
  ],
  guanshi: [
    "唐代斗拱有什么特点?",
    "琉璃瓦是怎么烧制的?",
    "大明宫的规模有多大?",
  ],
  zhaidi: [
    "唐代四合院的布局是怎样的?",
    "回廊在建筑中有什么作用?",
    "唐代官员的宅邸有什么等级规定?",
  ],
  yuanlin: [
    "白居易的园林有多大?",
    "唐代园林的水系如何设计?",
    "什么是'中隐'理想?",
  ],
};
