/**
 * 诗歌推荐引擎
 * 基于用户收藏分析喜好，生成推荐提示词，获取个性化推荐
 */

import { changLePoems, type Poem } from "@/data/poems";

// 用户偏好画像
export interface UserPreference {
    themes: Record<string, number>;      // 主题分布 {闲适: 3, 送别: 1}
    emotions: Record<string, number>;    // 情感倾向 {豁达: 2, 思乡: 1}
    periods: Record<string, number>;     // 时期偏好 {贞元: 2, 元和: 1}
    keywords: Record<string, number>;    // 关键词频率 {茅屋: 2, 酒: 1}
    totalCollected: number;              // 总收藏数
}

// 推荐候选诗歌（简化版，后续可由推荐服务返回）
export interface RecommendedPoem {
    title: string;
    author: string;
    dynasty: string;
    content: string[];
    reason: string;  // 推荐理由
    similarity: number; // 相似度 0-1
}

/**
 * 分析用户偏好
 * @param favoritePoemIds 用户收藏的诗歌ID列表
 */
export function analyzeUserPreference(favoritePoemIds: string[]): UserPreference {
    const preference: UserPreference = {
        themes: {},
        emotions: {},
        periods: {},
        keywords: {},
        totalCollected: favoritePoemIds.length
    };

    favoritePoemIds.forEach(poemId => {
        const poem = changLePoems.find(p => p.id === poemId);
        if (!poem) return;

        // 1. 分析时期偏好
        if (poem.year) {
            const period = extractPeriod(poem.year);
            preference.periods[period] = (preference.periods[period] || 0) + 1;
        }

        // 2. 分析关键词频率
        poem.keywords.forEach(kw => {
            preference.keywords[kw.word] = (preference.keywords[kw.word] || 0) + 1;
        });

        // 3. 分析主题和情感（基于背景和内容）
        analyzeThemeAndEmotion(poem, preference);
    });

    return preference;
}

/**
 * 从年份提取时期
 */
function extractPeriod(year: string): string {
    if (year.includes("贞元")) return "贞元";
    if (year.includes("元和")) return "元和";
    if (year.includes("长庆")) return "长庆";
    if (year.includes("大和")) return "大和";
    return "唐代";
}

/**
 * 分析主题和情感
 */
function analyzeThemeAndEmotion(poem: Poem, preference: UserPreference) {
    const text = poem.content.join(" ") + " " + poem.background;

    // 主题识别规则（可扩展为机器学习模型）
    const themeRules: Record<string, (string | RegExp)[]> = {
        "闲适": [/闲居/, /懒慢/, /晏如/, /安居/],
        "送别": [/送别/, /离别/, /王孙/, "别情"],
        "写景": [/早春/, /春/, /草/, /绿/],
        "饮酒": [/酒/, /饮/, /醅/, /壶/],
        "仕途": [/功名/, /典校/, /秘书/, /俸钱/]
    };

    // 情感识别规则
    const emotionRules: Record<string, (string | RegExp)[]> = {
        "豁达": [/勿言/, /各有徒/, /晏如/],
        "思乡": [/故人/, /荒凉/, "相见稀"],
        "励志": [/野火烧不尽/, /春风吹又生/],
        "闲适": [/懒慢/, /日高/, /头未梳/]
    };

    // 统计主题
    Object.entries(themeRules).forEach(([theme, patterns]) => {
        patterns.forEach(pattern => {
            if (typeof pattern === 'string' ? text.includes(pattern) : pattern.test(text)) {
                preference.themes[theme] = (preference.themes[theme] || 0) + 1;
            }
        });
    });

    // 统计情感
    Object.entries(emotionRules).forEach(([emotion, patterns]) => {
        patterns.forEach(pattern => {
            if (typeof pattern === 'string' ? text.includes(pattern) : pattern.test(text)) {
                preference.emotions[emotion] = (preference.emotions[emotion] || 0) + 1;
            }
        });
    });
}

/**
 * 生成推荐提示词
 * @param preference 用户偏好画像
 */
export function generateAIPrompt(preference: UserPreference): string {
    if (preference.totalCollected === 0) {
        return "请推荐3首唐代著名诗歌，适合初次了解唐诗的用户。";
    }

    // 提取主要偏好
    const topThemes = getTopKeys(preference.themes, 2);
    const topEmotions = getTopKeys(preference.emotions, 2);
    const topPeriods = getTopKeys(preference.periods, 2);
    const topKeywords = getTopKeys(preference.keywords, 3);

    let prompt = `你是一位唐代诗歌专家。基于以下用户喜好，推荐3首唐代诗歌（不要重复用户已收藏的诗歌）：\n\n`;

    prompt += `**用户收藏偏好分析：**\n`;

    if (topThemes.length > 0) {
        prompt += `- 主题偏好：${topThemes.join("、")}\n`;
    }

    if (topEmotions.length > 0) {
        prompt += `- 情感倾向：${topEmotions.join("、")}\n`;
    }

    if (topPeriods.length > 0) {
        prompt += `- 时期偏好：${topPeriods.join("、")}年间\n`;
    }

    if (topKeywords.length > 0) {
        prompt += `- 关注意象：${topKeywords.join("、")}\n`;
    }

    prompt += `\n**推荐要求：**\n`;
    prompt += `1. 每首诗提供：标题、作者、朝代、完整内容、推荐理由\n`;
    prompt += `2. 推荐理由要说明与用户喜好的关联\n`;
    prompt += `3. 优先推荐白居易、杜甫、李白等唐代著名诗人的作品\n`;
    prompt += `4. 以JSON格式返回，格式如下：\n`;
    prompt += `\`\`\`json
[
  {
    "title": "诗歌标题",
    "author": "作者",
    "dynasty": "唐",
    "content": ["第一句", "第二句", "..."],
    "reason": "推荐理由，说明为何符合用户喜好"
  }
]
\`\`\``;

    return prompt;
}

/**
 * 获取出现频率最高的N个key
 */
function getTopKeys(obj: Record<string, number>, n: number): string[] {
    return Object.entries(obj)
        .sort((a, b) => b[1] - a[1])
        .slice(0, n)
        .map(([key]) => key);
}

/**
 * 模拟智能推荐（后续可接入真实推荐接口）
 * @param preference 用户偏好
 */
export async function getAIRecommendations(preference: UserPreference): Promise<RecommendedPoem[]> {
    // 目前先用本地候选池，方便离线演示。
    return mockRecommendations(preference);
}

/**
 * 模拟推荐数据 - 扩展诗歌池
 */
function mockRecommendations(preference: UserPreference): RecommendedPoem[] {
    const poemPool: RecommendedPoem[] = [
        {
            title: "钱塘湖春行",
            author: "白居易",
            dynasty: "唐",
            content: [
                "孤山寺北贾亭西，水面初平云脚低。",
                "几处早莺争暖树，谁家新燕啄春泥。",
                "乱花渐欲迷人眼，浅草才能没马蹄。",
                "最爱湖东行不足，绿杨阴里白沙堤。"
            ],
            reason: "您喜欢描写自然景色的诗歌，这首诗展现了白居易对春天的细腻观察，与您收藏的《长安早春》风格相近。",
            similarity: 0.85
        },
        {
            title: "月下独酌",
            author: "李白",
            dynasty: "唐",
            content: [
                "花间一壶酒，独酌无相亲。",
                "举杯邀明月，对影成三人。",
                "月既不解饮，影徒随我身。",
                "暂伴月将影，行乐须及春。"
            ],
            reason: "您收藏的诗歌中多次出现'酒'的意象，这首李白的经典之作展现了诗人豪放不羁的性格和浪漫情怀。",
            similarity: 0.78
        },
        {
            title: "登高",
            author: "杜甫",
            dynasty: "唐",
            content: [
                "风急天高猿啸哀，渚清沙白鸟飞回。",
                "无边落木萧萧下，不尽长江滚滚来。",
                "万里悲秋常作客，百年多病独登台。",
                "艰难苦恨繁霜鬓，潦倒新停浊酒杯。"
            ],
            reason: "基于您对唐代社会现实的关注，推荐杜甫这首被誉为'古今七律第一'的佳作，体现了诗人深沉的家国情怀。",
            similarity: 0.72
        },
        {
            title: "琵琶行（节选）",
            author: "白居易",
            dynasty: "唐",
            content: [
                "浔阳江头夜送客，枫叶荻花秋瑟瑟。",
                "主人下马客在船，举酒欲饮无管弦。",
                "醉不成欢惨将别，别时茫茫江浸月。",
                "忽闻水上琵琶声，主人忘归客不发。"
            ],
            reason: "作为白居易的代表作之一，这首诗展现了他对社会底层人物的同情，与您关注的民生主题相符。",
            similarity: 0.80
        },
        {
            title: "春望",
            author: "杜甫",
            dynasty: "唐",
            content: [
                "国破山河在，城春草木深。",
                "感时花溅泪，恨别鸟惊心。",
                "烽火连三月，家书抵万金。",
                "白头搔更短，浑欲不胜簪。"
            ],
            reason: "这首诗体现了杜甫对国家命运的关切，如果您关注唐代历史变迁，这首诗值得细细品味。",
            similarity: 0.75
        },
        {
            title: "静夜思",
            author: "李白",
            dynasty: "唐",
            content: [
                "床前明月光，疑是地上霜。",
                "举头望明月，低头思故乡。"
            ],
            reason: "如果您在收藏中表现出思乡情感，这首李白最著名的思乡诗一定会引起您的共鸣。",
            similarity: 0.70
        },
        {
            title: "卖炭翁",
            author: "白居易",
            dynasty: "唐",
            content: [
                "卖炭翁，伐薪烧炭南山中。",
                "满面尘灰烟火色，两鬓苍苍十指黑。",
                "卖炭得钱何所营？身上衣裳口中食。",
                "可怜身上衣正单，心忧炭贱愿天寒。"
            ],
            reason: "这首诗深刻反映了唐代底层百姓的生活困境，展现了白居易'文章合为时而著'的创作理念。",
            similarity: 0.82
        },
        {
            title: "望岳",
            author: "杜甫",
            dynasty: "唐",
            content: [
                "岱宗夫如何？齐鲁青未了。",
                "造化钟神秀，阴阳割昏晓。",
                "荡胸生曾云，决眦入归鸟。",
                "会当凌绝顶，一览众山小。"
            ],
            reason: "如果您喜欢壮丽的自然景观描写，这首青年杜甫的豪情之作展现了泰山的雄伟气势。",
            similarity: 0.73
        },
        {
            title: "赋得古原草送别",
            author: "白居易",
            dynasty: "唐",
            content: [
                "离离原上草，一岁一枯荣。",
                "野火烧不尽，春风吹又生。",
                "远芳侵古道，晴翠接荒城。",
                "又送王孙去，萋萋满别情。"
            ],
            reason: "这是白居易16岁的成名作，展现了年轻诗人的才华和对生命力的赞美，充满朝气。",
            similarity: 0.88
        },
        {
            title: "将进酒",
            author: "李白",
            dynasty: "唐",
            content: [
                "君不见黄河之水天上来，奔流到海不复回。",
                "君不见高堂明镜悲白发，朝如青丝暮成雪。",
                "人生得意须尽欢，莫使金樽空对月。",
                "天生我材必有用，千金散尽还复来。"
            ],
            reason: "李白最豪放的饮酒诗，如果您喜欢'酒'的主题和豁达的情感，这首诗不可错过。",
            similarity: 0.76
        }
    ];

    // 根据用户偏好排序（相似度高的排前面）
    const sortedPool = [...poemPool].sort((a, b) => {
        // 可以根据用户偏好调整排序逻辑
        return b.similarity - a.similarity;
    });

    // 随机选择3首（从前6首中选，确保质量）
    const topCandidates = sortedPool.slice(0, 6);
    const shuffled = [...topCandidates].sort(() => Math.random() - 0.5);

    return shuffled.slice(0, 3);
}

/**
 * 解析推荐服务返回的JSON响应
 */
export function parseAIResponse(aiResponse: unknown): RecommendedPoem[] {
    try {
        // 字符串响应里可能包着一段JSON数组。
        if (typeof aiResponse === 'string') {
            const match = aiResponse.match(/\[[\s\S]*\]/);
            if (match) {
                return JSON.parse(match[0]);
            }
        }

        // 如果已经是数组，直接返回
        if (Array.isArray(aiResponse)) {
            return aiResponse;
        }

        return [];
    } catch (error) {
        return [];
    }
}
