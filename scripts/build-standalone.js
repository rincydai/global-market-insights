#!/usr/bin/env node
/**
 * 构建单文件版本 - 将所有数据内联到HTML中
 * 使用方法: node scripts/build-standalone.js
 */

const fs = require('fs');
const path = require('path');

// 读取所有JSON数据
function loadAllData() {
  const dataDir = path.join(__dirname, '../data');
  const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'manifest.json'), 'utf8'));
  
  const countriesData = {};
  manifest.countries.forEach(country => {
    const filePath = path.join(dataDir, `${country.slug}.json`);
    if (fs.existsSync(filePath)) {
      try {
        countriesData[country.slug] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        console.log(`✓ 加载 ${country.name} (${country.slug})`);
      } catch (e) {
        console.warn(`⚠ 跳过 ${country.slug}: ${e.message}`);
      }
    }
  });
  
  return { manifest, countries: countriesData };
}

// 生成内联数据脚本
function generateInlineScript(data) {
  return `
<script id="codex-inline-data">
  // 内联数据 - 由 build-standalone.js 自动生成
  // 生成时间: ${new Date().toISOString()}
  window.CODEX_INLINE_DATA = ${JSON.stringify(data, null, 2)};
</script>`;
}

// 读取index.html并注入数据
function buildStandalone() {
  console.log('🚀 开始构建单文件版本...\n');
  
  // 加载数据
  const data = loadAllData();
  console.log(`\n📊 数据统计:`);
  console.log(`   - 国家数: ${data.manifest.countries.length}`);
  console.log(`   - 已完成数据: ${Object.keys(data.countries).length}`);
  
  // 读取模板
  const indexPath = path.join(__dirname, '../index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  
  // 在 </head> 前注入数据
  const inlineScript = generateInlineScript(data);
  html = html.replace('</head>', `  ${inlineScript}\n</head>`);
  
  // 写入新文件
  const outputPath = path.join(__dirname, '../index-standalone.html');
  fs.writeFileSync(outputPath, html, 'utf8');
  
  console.log(`\n✅ 构建完成!`);
  console.log(`   输出文件: index-standalone.html`);
  console.log(`   文件大小: ${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`);
  console.log(`\n💡 现在可以直接双击 index-standalone.html 打开!`);
}

// 执行构建
try {
  buildStandalone();
} catch (error) {
  console.error('❌ 构建失败:', error.message);
  process.exit(1);
}
