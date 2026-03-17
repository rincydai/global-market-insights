#!/usr/bin/env python3
"""
构建单文件版本 - 将所有数据内联到HTML中
使用方法: python3 scripts/build-standalone.py
"""

import json
import os
from pathlib import Path
from datetime import datetime

def load_all_data():
    """加载所有JSON数据"""
    script_dir = Path(__file__).parent
    data_dir = script_dir.parent / 'data'
    
    # 加载manifest
    manifest_path = data_dir / 'manifest.json'
    with open(manifest_path, 'r', encoding='utf-8') as f:
        manifest = json.load(f)
    
    # 加载所有国家数据
    countries_data = {}
    for country in manifest['countries']:
        slug = country['slug']
        file_path = data_dir / f"{slug}.json"
        if file_path.exists():
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    countries_data[slug] = json.load(f)
                print(f"✓ 加载 {country['name']} ({slug})")
            except Exception as e:
                print(f"⚠ 跳过 {slug}: {e}")
    
    return {
        'manifest': manifest,
        'countries': countries_data
    }

def generate_inline_script(data):
    """生成内联数据脚本"""
    json_str = json.dumps(data, ensure_ascii=False, indent=2)
    timestamp = datetime.now().isoformat()
    
    return f"""
<script id="codex-inline-data">
  // 内联数据 - 由 build-standalone.py 自动生成
  // 生成时间: {timestamp}
  window.CODEX_INLINE_DATA = {json_str};
</script>"""

def bundle_app_script(project_dir):
    """将模块脚本打包为单文件脚本（用于 file:// 直接打开）"""
    files = [
        project_dir / "assets" / "modules" / "dom.js",
        project_dir / "assets" / "modules" / "config.js",
        project_dir / "assets" / "modules" / "charts.js",
        project_dir / "assets" / "modules" / "data.js",
        project_dir / "assets" / "modules" / "sections.js",
        project_dir / "assets" / "app.js"
    ]

    def transform(content):
        lines = []
        for line in content.splitlines():
            stripped = line.lstrip()
            if stripped.startswith("import "):
                continue
            if stripped.startswith("export "):
                line = line.replace("export ", "", 1)
            lines.append(line)
        return "\n".join(lines)

    parts = []
    for file_path in files:
        content = file_path.read_text(encoding="utf-8")
        parts.append(f"// {file_path.name}\n{transform(content)}")

    bundled = "\n\n".join(parts)
    return f"""
<script id="codex-inline-app">
{bundled}
</script>"""

def build_standalone():
    """构建单文件版本"""
    print('🚀 开始构建单文件版本...\n')
    
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    
    # 加载数据
    data = load_all_data()
    print(f"\n📊 数据统计:")
    print(f"   - 国家数: {len(data['manifest']['countries'])}")
    print(f"   - 已完成数据: {len(data['countries'])}")
    
    # 读取index.html
    index_path = project_dir / 'index.html'
    with open(index_path, 'r', encoding='utf-8') as f:
        html = f.read()
    
    # 在 </head> 前注入数据
    inline_script = generate_inline_script(data)
    html = html.replace('</head>', f'  {inline_script}\n</head>')

    # 注入内联脚本，避免 file:// 模式下模块脚本被阻止
    inline_app_script = bundle_app_script(project_dir)
    html = html.replace('<script type="module" src="./assets/app.js"></script>', inline_app_script)

    # 写入新文件
    output_path = project_dir / 'index-standalone.html'
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(html)
    
    file_size = output_path.stat().st_size / 1024
    print(f"\n✅ 构建完成!")
    print(f"   输出文件: index-standalone.html")
    print(f"   文件大小: {file_size:.2f} KB")
    print(f"\n💡 现在可以直接双击 index-standalone.html 打开!")
    print(f"   或者直接双击 index.html (如果使用http服务器)")

if __name__ == '__main__':
    try:
        build_standalone()
    except Exception as e:
        print(f'❌ 构建失败: {e}')
        import traceback
        traceback.print_exc()
        exit(1)
