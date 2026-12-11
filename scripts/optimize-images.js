/**
 * 图片优化工具 - 将PNG转换为WebP格式
 * 
 * 使用方法:
 * node scripts/optimize-images.js
 */

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// 需要优化的图片列表
const imagesToOptimize = [
    // ===== 首页图片 =====
    {
        input: 'src/assets/xs-tang-prosperity.png',
        output: 'src/assets/xs-tang-prosperity.webp',
        quality: 80,
        description: 'Hero背景图'
    },
    {
        input: 'src/assets/changan.png',
        output: 'src/assets/changan.webp',
        quality: 75,
        description: '长安地图'
    },
    {
        input: 'src/assets/luoyang.png',
        output: 'src/assets/luoyang.webp',
        quality: 75,
        description: '洛阳地图'
    },
    {
        input: 'src/assets/huangcheng_button.png',
        output: 'src/assets/huangcheng_button.webp',
        quality: 85,
        description: '皇宫按钮'
    },
    {
        input: 'src/assets/minju_button.png',
        output: 'src/assets/minju_button.webp',
        quality: 85,
        description: '民居按钮'
    },
    {
        input: 'src/assets/xinchangfang_button.png',
        output: 'src/assets/xinchangfang_button.webp',
        quality: 85,
        description: '宅邸按钮'
    },
    {
        input: 'src/assets/yuanlin_button.png',
        output: 'src/assets/yuanlin_button.webp',
        quality: 85,
        description: '园林按钮'
    },
    {
        input: 'src/assets/bjy_1_bj.png',
        output: 'src/assets/bjy_1_bj.webp',
        quality: 80,
        description: '常乐坊背景'
    },
    {
        input: 'src/assets/bjy_2_bj.png',
        output: 'src/assets/bjy_2_bj.webp',
        quality: 80,
        description: '皇城背景'
    },
    {
        input: 'src/assets/bjy_3_bj.png',
        output: 'src/assets/bjy_3_bj.webp',
        quality: 80,
        description: '新昌坊背景'
    },
    {
        input: 'src/assets/bjy_4_bj.png',
        output: 'src/assets/bjy_4_bj.webp',
        quality: 80,
        description: '履道里背景'
    },

    // ===== 其他页面图片 =====
    {
        input: 'src/assets/guanshi-bg.jpg',
        output: 'src/assets/guanshi-bg.webp',
        quality: 80,
        description: '官式建筑背景'
    },
    {
        input: 'src/assets/bjy_2_rw.png',
        output: 'src/assets/bjy_2_rw.webp',
        quality: 85,
        description: '白居易人物图-官式'
    },
    {
        input: 'src/assets/minju-bg.png',
        output: 'src/assets/minju-bg.webp',
        quality: 80,
        description: '民居背景'
    },
    {
        input: 'src/assets/bjy_1_rw.png',
        output: 'src/assets/bjy_1_rw.webp',
        quality: 85,
        description: '白居易人物图-民居'
    },
    {
        input: 'src/assets/zhaidi-bg.jpg',
        output: 'src/assets/zhaidi-bg.webp',
        quality: 80,
        description: '宅邸背景'
    },
    {
        input: 'src/assets/bjy_3_rw.png',
        output: 'src/assets/bjy_3_rw.webp',
        quality: 85,
        description: '白居易人物图-宅邸'
    },
    {
        input: 'src/assets/yuanlin-bg.jpg',
        output: 'src/assets/yuanlin-bg.webp',
        quality: 80,
        description: '园林背景'
    },
    {
        input: 'src/assets/bjy_4_rw.png',
        output: 'src/assets/bjy_4_rw.webp',
        quality: 85,
        description: '白居易人物图-园林'
    },

    // ===== 新增：缺失的WebP版本 =====
    {
        input: 'src/assets/hanyuandian.png',
        output: 'src/assets/hanyuandian.webp',
        quality: 80,
        description: '含元殿图片'
    },
    {
        input: 'src/assets/宣政殿.png',
        output: 'src/assets/宣政殿.webp',
        quality: 80,
        description: '宣政殿图片'
    },
    {
        input: 'src/assets/紫宸殿.png',
        output: 'src/assets/紫宸殿.webp',
        quality: 80,
        description: '紫宸殿图片'
    },
    {
        input: 'src/assets/兴庆宫.png',
        output: 'src/assets/兴庆宫.webp',
        quality: 80,
        description: '兴庆宫图片'
    },
    {
        input: 'src/assets/常乐坊展示图.png',
        output: 'src/assets/常乐坊展示图.webp',
        quality: 75,
        description: '常乐坊展示图（民居）'
    },
    {
        input: 'src/assets/官式建筑展示图.png',
        output: 'src/assets/官式建筑展示图.webp',
        quality: 75,
        description: '官式建筑展示图'
    },
    {
        input: 'src/assets/新昌坊展示图.png',
        output: 'src/assets/新昌坊展示图.webp',
        quality: 75,
        description: '新昌坊展示图（宅邸）'
    },
    {
        input: 'src/assets/履道里展示图.png',
        output: 'src/assets/履道里展示图.webp',
        quality: 75,
        description: '履道里展示图（园林）'
    },
    {
        input: 'src/assets/屋内展示.png',
        output: 'src/assets/屋内展示.webp',
        quality: 80,
        description: '屋内展示图'
    },
    {
        input: 'src/assets/屋内展示2.png',
        output: 'src/assets/屋内展示2.webp',
        quality: 80,
        description: '屋内展示图2'
    },
    {
        input: 'src/assets/宫殿展示.png',
        output: 'src/assets/宫殿展示.webp',
        quality: 80,
        description: '宫殿展示图'
    },
    {
        input: 'src/assets/宫殿展示2.png',
        output: 'src/assets/宫殿展示2.webp',
        quality: 80,
        description: '宫殿展示图2'
    },
    {
        input: 'src/assets/斗拱.png',
        output: 'src/assets/斗拱.webp',
        quality: 85,
        description: '斗拱细节图'
    },
    {
        input: 'src/assets/兴庆宫大门.png',
        output: 'src/assets/兴庆宫大门.webp',
        quality: 80,
        description: '兴庆宫大门'
    },
    {
        input: 'src/assets/兴庆宫龙池.png',
        output: 'src/assets/兴庆宫龙池.webp',
        quality: 75,
        description: '兴庆宫龙池'
    },
    {
        input: 'src/assets/lotus.png',
        output: 'src/assets/lotus.webp',
        quality: 80,
        description: '莲花导航图标'
    },
    {
        input: 'src/assets/xs-changshengdian.png',
        output: 'src/assets/xs-changshengdian.webp',
        quality: 80,
        description: '长生殿示意图'
    },
    {
        input: 'src/assets/xs-feishuangdian.png',
        output: 'src/assets/xs-feishuangdian.webp',
        quality: 80,
        description: '飞霜殿示意图'
    },
    {
        input: 'src/assets/yingtianmen.png',
        output: 'src/assets/yingtianmen.webp',
        quality: 80,
        description: '应天门图片'
    }
];

async function optimizeImage(imageConfig) {
    const { input, output, quality, description } = imageConfig;

    try {
        // 检查输入文件是否存在
        if (!fs.existsSync(input)) {
            console.error(`❌ 文件不存在: ${input}`);
            return null;
        }

        // 获取原始文件大小
        const originalStats = fs.statSync(input);
        const originalSize = originalStats.size;

        // 转换为WebP
        await sharp(input)
            .webp({
                quality,
                effort: 6  // 最高压缩努力程度 (0-6)
            })
            .toFile(output);

        // 获取压缩后文件大小
        const compressedStats = fs.statSync(output);
        const compressedSize = compressedStats.size;

        // 计算压缩率
        const savings = ((originalSize - compressedSize) / originalSize * 100).toFixed(2);
        const originalSizeKB = (originalSize / 1024).toFixed(2);
        const compressedSizeKB = (compressedSize / 1024).toFixed(2);

        console.log(`✅ ${description}`);
        console.log(`   原始: ${originalSizeKB} KB`);
        console.log(`   压缩: ${compressedSizeKB} KB`);
        console.log(`   节省: ${savings}%`);
        console.log('');

        return {
            description,
            originalSize,
            compressedSize,
            savings: parseFloat(savings)
        };
    } catch (error) {
        console.error(`❌ 处理失败 ${description}:`, error.message);
        return null;
    }
}

async function main() {
    console.log('🚀 开始优化图片...\n');
    console.log('='.repeat(60));
    console.log('');

    const results = [];

    for (const imageConfig of imagesToOptimize) {
        const result = await optimizeImage(imageConfig);
        if (result) {
            results.push(result);
        }
    }

    // 统计总览
    console.log('='.repeat(60));
    console.log('\n📊 优化统计:\n');

    const totalOriginal = results.reduce((sum, r) => sum + r.originalSize, 0);
    const totalCompressed = results.reduce((sum, r) => sum + r.compressedSize, 0);
    const totalSavings = ((totalOriginal - totalCompressed) / totalOriginal * 100).toFixed(2);

    console.log(`   原始总大小: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   压缩后大小: ${(totalCompressed / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   总节省空间: ${totalSavings}%`);
    console.log(`   节省: ${((totalOriginal - totalCompressed) / 1024 / 1024).toFixed(2)} MB`);
    console.log('');
    console.log('✨ 优化完成！\n');
}

main().catch(console.error);
