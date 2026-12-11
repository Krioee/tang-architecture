export interface PoemKeyword {
    word: string;
    explanation: string;
}

export interface Poem {
    id: string;
    title: string;
    author: string;
    dynasty: string;
    content: string[];
    background: string;
    keywords: PoemKeyword[];
    year?: string;
    location?: string;
}

export const changLePoems: Poem[] = [
    {
        id: "changle-1",
        title: "常乐里闲居偶题十六韵",
        author: "白居易",
        dynasty: "唐",
        year: "贞元二十年（804年）",
        location: "长安·常乐坊",
        content: [
            "帝都名利场，鸡鸣无安居。",
            "独有懒慢者，日高头未梳。",
            "工拙性不同，进退迹遂殊。",
            "幸逢太平代，天子好文儒。",
            "小才难大用，典校在秘书。",
            "三旬两入省，因得养顽疏。",
            "茅屋四五间，一马二仆夫。",
            "俸钱万六千，月给亦有余。",
            "既无衣食牵，亦少人事拘。",
            "遂使少年心，日日常晏如。",
            "勿言无知己，躁静各有徒。",
            "兰台七八人，出处与之俱。",
            "旬时阻谈笑，旦夕望轩车。",
            "谁能雠校闲，解带卧吾庐。",
            "窗前有竹玩，门处有酒酤。",
            "何以待君子，数竿对一壶。"
        ],
        background: "此诗作于白居易任秘书省校书郎期间，描写了他在常乐坊简朴而自在的闲居生活。诗中'茅屋四五间'正是对常乐坊居所的真实写照。",
        keywords: [
            { word: "茅屋", explanation: "唐代普通士人的住所，以夯土为墙、茅草覆顶，虽简陋却清雅。" },
            { word: "校书", explanation: "秘书省校书郎，正九品上，负责校对宫廷藏书，是白居易初入仕途的第一个官职。" },
            { word: "竹玩", explanation: "观赏竹子，体现文人雅趣。白居易爱竹，称'宁可食无肉，不可居无竹'。" }
        ]
    },
    {
        id: "changle-2",
        title: "初到长安",
        author: "白居易",
        dynasty: "唐",
        year: "贞元十六年（800年）",
        location: "长安·常乐坊",
        content: [
            "米价贱如土，酒钱贫似水。",
            "旅舍荒凉甚，故人相见稀。",
            "功名未可必，身世两相违。",
            "唯有门前柳，春来依旧绿。"
        ],
        background: "白居易29岁进士及第后初入长安，租住在常乐坊的简陋茅屋中。此时他尚无积蓄，生活拮据，但满怀壮志。",
        keywords: [
            { word: "旅舍", explanation: "指白居易在常乐坊租住的简陋住所，反映了初入长安士子的生活状态。" },
            { word: "功名", explanation: "指科举及第后的仕途发展。白居易虽已中进士，但前途未卜。" }
        ]
    },
    {
        id: "changle-3",
        title: "长安早春",
        author: "白居易",
        dynasty: "唐",
        year: "贞元年间",
        location: "长安·常乐坊",
        content: [
            "霁景朱明早，芳时白昼长。",
            "秾因天与色，丽共日争光。",
            "剪碧排千萼，研朱染万房。",
            "烟条涂石绿，粉蕊扑雌黄。",
            "根动彤云涌，枝摇赤羽翔。",
            "九微灯炫转，七宝帐荧煌。",
            "淑气熏行径，清尘接步障。",
            "雨垂珠箔湿，风引翠帘扬。",
            "影透衣香润，光凝歌黛凉。",
            "斜分钗朵重，低插鬓云长。",
            "坐惜残芳晚，归嫌短晷忙。",
            "唯应探春梦，已绕镜湖傍。"
        ],
        background: "描写长安早春时节的美景，白居易在常乐坊居住期间，常常外出游览，感受京城的繁华与春意。",
        keywords: [
            { word: "九微灯", explanation: "古代一种精美的灯具，有多个灯芯，常用于贵族府邸。" },
            { word: "七宝帐", explanation: "装饰华丽的帐幔，用多种珍宝装饰，形容富贵人家的奢华。" }
        ]
    },
    {
        id: "changle-4",
        title: "问刘十九",
        author: "白居易",
        dynasty: "唐",
        year: "元和年间",
        location: "长安",
        content: [
            "绿蚁新醅酒，红泥小火炉。",
            "晚来天欲雪，能饮一杯无？"
        ],
        background: "这首脍炙人口的小诗，展现了白居易邀请友人共饮的温馨场景。虽然不一定写于常乐坊，但反映了他简朴而富有情趣的生活方式。",
        keywords: [
            { word: "绿蚁", explanation: "新酿的酒未经过滤，表面浮起绿色泡沫，形如蚂蚁，故称绿蚁。" },
            { word: "红泥火炉", explanation: "用红泥制成的小火炉，用于温酒，体现了唐代文人的生活情趣。" }
        ]
    },
    {
        id: "changle-5",
        title: "赋得古原草送别",
        author: "白居易",
        dynasty: "唐",
        year: "贞元三年（787年）",
        location: "长安",
        content: [
            "离离原上草，一岁一枯荣。",
            "野火烧不尽，春风吹又生。",
            "远芳侵古道，晴翠接荒城。",
            "又送王孙去，萋萋满别情。"
        ],
        background: "这是白居易16岁时的成名作，传说他初到长安时以此诗拜见名士顾况，顾况读后大为赞赏，说'有才如此，居亦易矣'。",
        keywords: [
            { word: "离离", explanation: "草木茂盛的样子。" },
            { word: "王孙", explanation: "贵族子弟，这里指即将远行的友人。" }
        ]
    }
];
