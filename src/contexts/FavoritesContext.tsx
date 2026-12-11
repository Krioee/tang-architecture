import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { toast } from 'sonner';
import VisualIcon, { type VisualIconKey } from '@/components/common/VisualIcon';
import {
    LOCAL_STORAGE_KEYS,
    readStoredArray,
    readStoredStringIds,
    writeStoredValue,
} from '@/lib/demoStorage';
import { createListenerRegistry } from '@/lib/listenerRegistry';


export interface Achievement {
    id: string;
    title: string;
    description: string;
    iconKey: VisualIconKey;
    icon?: string;
    unlocked: boolean;
    unlockedAt?: number;
}


export interface ArchitectureBookmark {
    id: string;              // 书签ID（如 'minju-rent', 'guanshi-menji'）
    buildingId: string;      // 关联的建筑ID
    name: string;            // 书签名称（如 '常乐坊租契'）
    description: string;     // 书签描述
    iconKey: VisualIconKey;   // 图标键名
    icon?: string;
    collected: boolean;      // 是否已收集
    collectedAt?: number;    // 收集时间戳
}


export interface CollectionReward {
    id: string;
    title: string;
    description: string;
    type: 'poem' | 'wallpaper';  // 奖励类型：彩蛋诗或壁纸
    content: string;         // 奖励内容（诗句或壁纸URL）
    unlocked: boolean;
}


export type AchievementUnlockCallback = (achievement: Achievement) => void;

interface FavoritesContextType {
    favorites: string[];              // 建筑收藏
    poemFavorites: string[];          // 诗歌收藏  新增
    achievements: Achievement[];
    bookmarks: ArchitectureBookmark[];
    collectionReward: CollectionReward | null;
    toggleFavorite: (buildingId: string) => void;
    togglePoemFavorite: (poemId: string) => void;
    isFavorited: (buildingId: string) => boolean;
    isPoemFavorited: (poemId: string) => boolean;
    clearFavorites: () => void;
    clearPoemFavorites: () => void;
    resetAchievements: () => void;
    onAchievementUnlock: (callback: AchievementUnlockCallback) => () => void;
    collectBookmark: (bookmarkId: string) => void;
    resetBookmarks: () => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const achievementIconKeys: Record<string, VisualIconKey> = {
    first_collection: 'achievementScroll',
    daming_palace: 'landmark',
    huaqing_palace: 'flame',
    master_builder: 'crown',
};

const bookmarkIconKeys: Record<string, VisualIconKey> = {
    'minju-rent': 'document',
    'guanshi-menji': 'shield',
    'zhaidi-borrowed-scenery': 'ruler',
    'yuanlin-lotus-stone': 'sparkles',
};

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
    // 从localStorage读取收藏列表
    const [favorites, setFavorites] = useState<string[]>(() =>
        readStoredStringIds(localStorage, LOCAL_STORAGE_KEYS.favorites)
    );


    const [poemFavorites, setPoemFavorites] = useState<string[]>(() =>
        readStoredStringIds(localStorage, LOCAL_STORAGE_KEYS.poemFavorites)
    );


    const defaultAchievements = useMemo<Achievement[]>(() => [
        {
            id: 'first_collection',
            title: '初识唐韵',
            description: '收藏第1个建筑，开启唐代建筑探索之旅',
            iconKey: 'achievementScroll',
            unlocked: false,
        },
        {
            id: 'daming_palace',
            title: '大明三殿',
            description: '收藏大明宫三大殿（含元殿、宣政殿、紫宸殿）',
            iconKey: 'landmark',
            unlocked: false,
        },
        {
            id: 'huaqing_palace',
            title: '华清胜景',
            description: '收藏华清宫三景（飞霜殿、长生殿、九龙桥）',
            iconKey: 'flame',
            unlocked: false,
        },
        {
            id: 'master_builder',
            title: '大唐建筑大师',
            description: '收藏全部8个建筑与景观，成为真正的唐代建筑专家',
            iconKey: 'crown',
            unlocked: false,
        },
    ], []);

    const normalizeAchievements = (items: Achievement[]): Achievement[] =>
        items.map((achievement) => ({
            ...achievement,
            iconKey: achievementIconKeys[achievement.id] || 'achievementScroll',
        }));

    const [achievements, setAchievements] = useState<Achievement[]>(() => {
        type AchievementState = Pick<Achievement, 'id' | 'unlocked' | 'unlockedAt'>;
        const saved = readStoredArray(
            localStorage,
            LOCAL_STORAGE_KEYS.achievements,
            (value): value is AchievementState => {
                if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
                const item = value as Partial<AchievementState>;
                return typeof item.id === 'string' && typeof item.unlocked === 'boolean' &&
                    (item.unlockedAt === undefined || typeof item.unlockedAt === 'number');
            },
        );
        const savedById = new Map((saved ?? []).map((item) => [item.id, item]));
        return normalizeAchievements(defaultAchievements.map((item) => {
            const state = savedById.get(item.id);
            return state ? { ...item, unlocked: state.unlocked, unlockedAt: state.unlockedAt } : { ...item };
        }));
    });


    const defaultBookmarks = useMemo<ArchitectureBookmark[]>(() => [
        {
            id: 'minju-rent',
            buildingId: 'minju',
            name: '常乐坊租契',
            description: '贞元年间的赁宅契约，月租五百文',
            iconKey: 'document',
            collected: false,
        },
        {
            id: 'guanshi-menji',
            buildingId: 'guanshi',
            name: '皇城门戟',
            description: '五品官员的门戟列阵图样',
            iconKey: 'shield',
            collected: false,
        },
        {
            id: 'zhaidi-borrowed-scenery',
            buildingId: 'zhaidi',
            name: '新昌坊借景窗',
            description: '池西亭中观慈恩寺塔影的借景原理',
            iconKey: 'ruler',
            collected: false,
        },
        {
            id: 'yuanlin-lotus-stone',
            buildingId: 'yuanlin',
            name: '履道里莲花石',
            description: '池边铺地的莲花纹卵石特写',
            iconKey: 'sparkles',
            collected: false,
        },
    ], []);

    const normalizeBookmarks = (items: ArchitectureBookmark[]): ArchitectureBookmark[] =>
        items.map((bookmark) => ({
            ...bookmark,
            iconKey: bookmarkIconKeys[bookmark.id] || 'archiveScroll',
        }));

    const [bookmarks, setBookmarks] = useState<ArchitectureBookmark[]>(() => {
        type BookmarkState = Pick<ArchitectureBookmark, 'id' | 'collected' | 'collectedAt'>;
        const saved = readStoredArray(
            localStorage,
            LOCAL_STORAGE_KEYS.bookmarks,
            (value): value is BookmarkState => {
                if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
                const item = value as Partial<BookmarkState>;
                return typeof item.id === 'string' && typeof item.collected === 'boolean' &&
                    (item.collectedAt === undefined || typeof item.collectedAt === 'number');
            },
        );
        const savedById = new Map((saved ?? []).map((item) => [item.id, item]));
        return normalizeBookmarks(defaultBookmarks.map((item) => {
            const state = savedById.get(item.id);
            return state ? { ...item, collected: state.collected, collectedAt: state.collectedAt } : { ...item };
        }));
    });


    const collectionReward: CollectionReward = {
        id: 'full-collection-reward',
        title: '四艺全收',
        description: '集齐四枚建筑书签，解锁乐天亲笔彩蛋诗',
        type: 'poem',
        content: `《题四艺书签》

租契门戟借景窗，莲花石上见禅光。
四般雅物皆成册，不负唐人营造章。

—— 乐天居士 题`,
        unlocked: false,
    };


    const unlockCallbacksRef = useRef(createListenerRegistry<Achievement>());
    const rewardToastTimerRef = useRef<number | null>(null);

    // 收藏变化时保存到localStorage
    useEffect(() => {
        writeStoredValue(localStorage, LOCAL_STORAGE_KEYS.favorites, favorites);
    }, [favorites]);


    useEffect(() => {
        writeStoredValue(localStorage, LOCAL_STORAGE_KEYS.poemFavorites, poemFavorites);
    }, [poemFavorites]);


    useEffect(() => {
        writeStoredValue(localStorage, LOCAL_STORAGE_KEYS.achievements, achievements);
    }, [achievements]);


    useEffect(() => {
        writeStoredValue(localStorage, LOCAL_STORAGE_KEYS.bookmarks, bookmarks);
    }, [bookmarks]);

    // 切换收藏状态
    const toggleFavorite = (buildingId: string) => {
        setFavorites(prev => {
            const isAdding = !prev.includes(buildingId);
            const newFavorites = isAdding
                ? [...prev, buildingId]
                : prev.filter(id => id !== buildingId);


            if (isAdding) {
                toast.success('已加入收藏', {
                    description: '点击右侧奖杯图标查看收藏与成就',
                    duration: 2000,
                });
            } else {
                toast.info('已取消收藏', {
                    duration: 1500,
                });
            }


            return newFavorites;
        });
    };


    const recalculateAchievements = useCallback((currentFavorites: string[]) => {
        const damingPalaceIds = ['hanyuandian', 'xuanzhengdian', 'zichendian'];
        const huaqingPalaceIds = ['feishuangdian', 'changshengdian', 'jiulongqiao'];

        setAchievements(prev => {
            const updated = prev.map(achievement => {
                let shouldUnlock = false;

                // 根据成就ID检查条件
                switch (achievement.id) {
                    case 'first_collection':
                        shouldUnlock = currentFavorites.length >= 1;
                        break;
                    case 'daming_palace':
                        shouldUnlock = damingPalaceIds.every(id => currentFavorites.includes(id));
                        break;
                    case 'huaqing_palace':
                        shouldUnlock = huaqingPalaceIds.every(id => currentFavorites.includes(id));
                        break;
                    case 'master_builder':
                        shouldUnlock = currentFavorites.length >= 8;
                        break;
                    default:
                        shouldUnlock = achievement.unlocked; // 保持原状态
                }

                // 如果状态发生变化
                if (shouldUnlock !== achievement.unlocked) {
                    if (shouldUnlock) {

                        const unlockedAchievement = {
                            ...achievement,
                            unlocked: true,
                            unlockedAt: Date.now(),
                        };

                        // 触发所有注册的回调函数
                        unlockCallbacksRef.current.emit(unlockedAchievement);

                        // 显示成就解锁通知
                        toast(
                            <div className="flex items-center gap-3">
                                <VisualIcon iconKey={achievement.iconKey} className="h-8 w-8 text-tang-ochre" />
                                <div>
                                    <p className="font-bold text-tang-red">成就解锁</p>
                                    <p className="text-sm">{achievement.title}</p>
                                    <p className="text-xs text-tang-black/60">{achievement.description}</p>
                                </div>
                            </div>,
                            {
                                duration: 4000,
                                style: {
                                    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                                    border: '2px solid #D4AF37',
                                }
                            }
                        );

                        return unlockedAchievement;
                    } else {

                        return {
                            ...achievement,
                            unlocked: false,
                            unlockedAt: undefined,
                        };
                    }
                }

                // 状态未变化，返回原成就
                return achievement;
            });

            return updated;
        });
    }, []);

    useEffect(() => {
        recalculateAchievements(favorites);
    }, [favorites, recalculateAchievements]);

    useEffect(() => () => {
        if (rewardToastTimerRef.current !== null) {
            window.clearTimeout(rewardToastTimerRef.current);
        }
    }, []);


    const togglePoemFavorite = (poemId: string) => {
        setPoemFavorites(prev => {
            const isAdding = !prev.includes(poemId);
            const newFavorites = isAdding
                ? [...prev, poemId]
                : prev.filter(id => id !== poemId);

            // 显示Toast提示
            if (isAdding) {
                toast.success('已收藏诗歌', {
                    description: `已收藏第 ${newFavorites.length} 首诗歌`,
                    duration: 2000,
                });
            } else {
                toast.info('已取消收藏', {
                    duration: 1500,
                });
            }

            return newFavorites;
        });
    };

    // 检查是否已收藏
    const isFavorited = (buildingId: string) => {
        return favorites.includes(buildingId);
    };


    const isPoemFavorited = (poemId: string) => {
        return poemFavorites.includes(poemId);
    };

    // 清空所有收藏
    const clearFavorites = () => {
        setFavorites([]);

        toast.info('已清空所有收藏，成就状态已重置');
    };


    const clearPoemFavorites = () => {
        setPoemFavorites([]);
        toast.info('已清空所有诗歌收藏');
    };


    const resetAchievements = () => {
        setAchievements(defaultAchievements);
        toast.info('成就已重置');
    };


    const collectBookmark = (bookmarkId: string) => {
        setBookmarks(prev => {
            const bookmark = prev.find(b => b.id === bookmarkId);
            if (!bookmark || bookmark.collected) {
                return prev; // 已经收集过或不存在
            }

            const updated = prev.map(b =>
                b.id === bookmarkId
                    ? { ...b, collected: true, collectedAt: Date.now() }
                    : b
            );

            // 显示Toast提示
            toast.success('获得建筑书签', {
                description: `${bookmark.name} - ${bookmark.description}`,
                duration: 3000,
            });

            // 检查是否集齐四枚
            const allCollected = updated.every(b => b.collected);
            if (allCollected) {
                if (rewardToastTimerRef.current !== null) {
                    window.clearTimeout(rewardToastTimerRef.current);
                }
                rewardToastTimerRef.current = window.setTimeout(() => {
                    toast.success('恭喜！集齐四枚建筑书签', {
                        description: '解锁乐天亲笔彩蛋诗《题四艺书签》',
                        duration: 5000,
                    });
                    rewardToastTimerRef.current = null;
                }, 1000);
            }

            return updated;
        });
    };


    const resetBookmarks = () => {
        setBookmarks(defaultBookmarks);
        toast.info('书签已重置');
    };


    const onAchievementUnlock = useCallback((callback: AchievementUnlockCallback) => {
        return unlockCallbacksRef.current.subscribe(callback);
    }, []);

    return (
        <FavoritesContext.Provider value={{
            favorites,
            poemFavorites,
            achievements,
            bookmarks,
            collectionReward,
            toggleFavorite,
            togglePoemFavorite,
            isFavorited,
            isPoemFavorited,
            clearFavorites,
            clearPoemFavorites,
            resetAchievements,
            collectBookmark,
            resetBookmarks,
            onAchievementUnlock,
        }}>
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    const context = useContext(FavoritesContext);
    if (context === undefined) {
        throw new Error('useFavorites must be used within a FavoritesProvider');
    }
    return context;
}
