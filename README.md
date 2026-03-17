# 🌍 云厂商全球化市场调研分析框架

> 专为云厂商Go to Global Market设计的区域市场调研分析工具

[![版本](https://img.shields.io/badge/版本-2.0.0-blue.svg)](./CHANGELOG.md)
[![文档](https://img.shields.io/badge/文档-完整-green.svg)](./PROJECT_GUIDE.md)
[![数据](https://img.shields.io/badge/市场-12个-orange.svg)](#)

---

## 🚀 快速开始 (3步)

### 1. 启动服务

#### Mac用户:
```bash
# 方式1: 双击启动脚本
双击 "启动.command" 

# 方式2: 终端命令
cd /Users/daidai1117/Desktop/市场扫描/codex
python3 -m http.server 8080
```

#### Windows用户:
```bash
# 方式1: 双击启动脚本
双击 "启动.bat"

# 方式2: 命令提示符
cd C:\path\to\codex
python -m http.server 8080
```

### 2. 打开浏览器

访问: http://localhost:8080

### 3. 开始使用

- 右上角切换国家
- 顶部导航快速跳转
- 点击"导出PDF"保存报告

---

## 📊 当前市场覆盖

| 国家 | 完整度 | 优先级 | 状态 |
|------|--------|--------|------|
| 🇮🇩 印尼 | 🟢 100% | P1 | ✅ 完整 |
| 🇸🇦 沙特 | 🟡 65% | P2 | 🚧 部分 |
| 🇸🇬 新加坡 | 🟡 70% | P1 | 🚧 部分 |
| 🇯🇵 日本 | 🔴 30% | P2 | 📝 草稿 |
| 🇩🇪 德国 | 🔴 25% | P3 | 📝 草稿 |
| 🇺🇸 美国 | 🔴 20% | P1 | 📝 草稿 |
| 🇹🇭 泰国 | 🔴 10% | 待评估 | 📝 草稿 |
| 🇻🇳 越南 | 🔴 10% | 待评估 | 📝 草稿 |
| 🇵🇭 菲律宾 | 🔴 10% | 待评估 | 📝 草稿 |
| 🇮🇱 以色列 | 🔴 10% | 待评估 | 📝 草稿 |
| 🇦🇪 阿联酋 | 🔴 10% | 待评估 | 📝 草稿 |
| 🇧🇷 巴西 | 🔴 10% | 待评估 | 📝 草稿 |

---

## 🎯 核心功能

### 14个战略决策模块

<table>
  <tr>
    <td>✅ 核心摘要</td>
    <td>✅ 宏观环境</td>
    <td>✅ 云市场</td>
    <td>✅ 竞争分析</td>
  </tr>
  <tr>
    <td>✅ 厂商对比</td>
    <td>✅ 厂商详情</td>
    <td>✅ 重点行业</td>
    <td>✅ 营商环境</td>
  </tr>
  <tr>
    <td>✅ 运营就绪</td>
    <td>✅ GTM策略</td>
    <td>✅ 财务预测</td>
    <td>✅ 风险评估</td>
  </tr>
  <tr>
    <td colspan="2">✅ 战略结论</td>
    <td colspan="2">✅ 数据来源</td>
  </tr>
</table>

### 核心价值

- **决策效率** - 3分钟高管决策视图
- **标准化** - 统一结构便于对比
- **可追溯** - 每条数据都有出处
- **可操作** - 明确建议+执行路线图

---

## 📚 文档导航

| 文档 | 说明 |
|------|------|
| [使用说明.md](./使用说明.md) | ⭐ 快速上手指南 |
| [PROJECT_GUIDE.md](./PROJECT_GUIDE.md) | 📖 完整开发文档 |
| [CHANGELOG.md](./CHANGELOG.md) | 📝 版本更新日志 |
| [data/template.json](./data/template.json) | 📋 新增市场模板 |

---

## 🛠️ 快速任务

### 添加新市场

```bash
# 1. 复制模板
cp data/template.json data/vietnam.json

# 2. 填充数据 (使用编辑器打开vietnam.json)

# 3. 更新清单
# 在 data/manifest.json 添加:
# {"name": "越南", "slug": "vietnam"}

# 4. 刷新浏览器查看
```

### 自定义品牌

编辑 `assets/styles.css`:

```css
:root {
  --accent: #YOUR_COLOR;     /* 主色调 */
  --accent-2: #YOUR_COLOR;   /* 辅助色 */
  --accent-3: #YOUR_COLOR;   /* 强调色 */
}
```

### 导出报告

1. 在浏览器中打开报告
2. 点击右上角"导出PDF"
3. 使用浏览器打印功能 → 另存为PDF

---

## 🎓 示例: 印尼市场报告

完整的印尼市场分析包含:

- **市场优先级**: P1 (重点进入)
- **投资规模**: $8-15M
- **3年收入预测**: Y1 $3.5M → Y3 $28M
- **进入方式**: 合资公司 + 本地DC托管
- **3阶段路线图**: 市场验证 → 规模扩张 → 市场领先
- **综合风险评分**: 6/10 (中等风险)

查看完整报告: 启动服务后切换到"印尼"

---

## ⚙️ 技术架构

- **前端**: 原生JavaScript (无框架,轻量级)
- **数据**: JSON格式 (易维护,易扩展)
- **图表**: SVG原生渲染 (无依赖)
- **样式**: CSS Grid/Flexbox (现代布局)
- **服务**: Python HTTP Server (零配置)

---

## ❓ 常见问题

<details>
<summary><b>Q: 为什么不能直接双击 index.html?</b></summary>

浏览器安全限制,`file://` 协议无法加载JSON。必须通过HTTP服务器访问。

**解决方案**:
- 使用提供的启动脚本 (推荐)
- 或手动运行 `python3 -m http.server 8080`
</details>

<details>
<summary><b>Q: 如何添加更多市场?</b></summary>

参考 [PROJECT_GUIDE.md](./PROJECT_GUIDE.md) 详细步骤:

1. 复制 `template.json` 到 `data/your-country.json`
2. 按TODO提示填充数据
3. 在 `manifest.json` 添加国家信息
4. 刷新浏览器
</details>

<details>
<summary><b>Q: 数据更新频率?</b></summary>

建议:
- 核心市场: 季度更新
- 观望市场: 半年更新
- 重大事件: 及时更新
</details>

<details>
<summary><b>Q: 如何分享给团队?</b></summary>

- **方式1**: 压缩整个文件夹发送
- **方式2**: 部署到内网服务器
- **方式3**: 导出PDF分享 (静态版本)
</details>

---

## 🗺️ 路线图

### v2.1 (规划中)
- [ ] 多市场对比视图
- [ ] 数据完整度可视化
- [ ] Hash路由支持 (#country/section)
- [ ] 搜索功能

### v2.2 (未来)
- [ ] Excel导出
- [ ] 单文件打包版本
- [ ] 深色模式
- [ ] 离线PWA

### v3.0 (远期)
- [ ] AI辅助填充
- [ ] 实时数据源接入
- [ ] 协作编辑
- [ ] 移动端优化

---

## 👥 贡献

如需添加新市场或提出建议:

1. 📧 发送至: strategy-team@company.com
2. 💬 联系战略分析团队
3. 📝 提交数据更新申请

---

## 📄 许可

本框架为内部战略工具,仅供授权团队使用。

---

## 🙏 致谢

感谢以下数据来源支持:
- Gartner, IDC, Statista
- 世界银行, IMF
- 各国统计局
- Tech in Asia, TechCrunch

---

<p align="center">
  <b>云厂商全球化市场调研分析框架 v2.0</b><br>
  最后更新: 2026-02-10
</p>
