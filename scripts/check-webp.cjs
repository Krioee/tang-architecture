const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const assetsDir = path.join(__dirname, '..', 'src', 'assets');

// 查找所有PNG文件
const pngFiles = fs.readdirSync(assetsDir).filter(f => f.endsWith('.png'));

console.log(`找到 ${pngFiles.length} 个PNG文件\n`);

// 检查哪些缺少WebP版本
const missingWebp = [];
pngFiles.forEach(pngFile => {
    const webpFile = pngFile.replace('.png', '.webp');
    const webpPath = path.join(assetsDir, webpFile);
    
    if (!fs.existsSync(webpPath)) {
        missingWebp.push(pngFile);
    }
});

console.log(`需要转换的PNG文件 (${missingWebp.length} 个):`);
missingWebp.forEach((f, i) => {
    const size = (fs.statSync(path.join(assetsDir, f)).size / 1024 / 1024).toFixed(2);
    console.log(`  ${i + 1}. ${f} (${size} MB)`);
});

if (missingWebp.length === 0) {
    console.log('\n✅ 所有PNG文件都有对应的WebP版本！');
    process.exit(0);
}

console.log('\n开始转换...');

// 使用cwebp转换（如果可用）
let converted = 0;
let failed = 0;

missingWebp.forEach((pngFile, index) => {
    try {
        const inputPath = path.join(assetsDir, pngFile);
        const outputPath = path.join(assetsDir, pngFile.replace('.png', '.webp'));
        
        console.log(`\n[${index + 1}/${missingWebp.length}] 转换: ${pngFile}`);
        
        // 尝试使用cwebp
        execSync(`cwebp -q 80 "${inputPath}" -o "${outputPath}"`, { stdio: 'inherit' });
        
        const originalSize = fs.statSync(inputPath).size;
        const newSize = fs.statSync(outputPath).size;
        const reduction = ((1 - newSize / originalSize) * 100).toFixed(1);
        
        console.log(`  ✅ 完成! 原始: ${(originalSize/1024/1024).toFixed(2)}MB → WebP: ${(newSize/1024/1024).toFixed(2)}MB (减少${reduction}%)`);
        converted++;
    } catch (error) {
        console.error(`  ❌ 转换失败: ${error.message}`);
        failed++;
    }
});

console.log(`\n\n转换完成统计:`);
console.log(`  ✅ 成功: ${converted} 个`);
console.log(`  ❌ 失败: ${failed} 个`);
console.log(`\n请手动安装 cwebp: https://developers.google.com/speed/webp/download`);
console.log(`或者使用在线工具批量转换`);
