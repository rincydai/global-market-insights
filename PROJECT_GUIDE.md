# 云厂商全球化市场调研分析框架

## 📋 项目概述

这是一个专为**云厂商Go to Global Market**设计的区域市场调研分析框架,帮助战略团队快速评估目标市场的可行性、机会与风险。

### 核心特性

- ✅ **标准化框架** - 所有市场使用统一数据结构,便于横向对比
- ✅ **决策导向** - 每个模块直达"So What",支持高管快速决策
- ✅ **可视化呈现** - 交互式单页报告,支持导出PDF
- ✅ **模块化设计** - 14个核心模块,可根据市场灵活调整
- ✅ **数据驱动** - 强调量化指标与信息来源可追溯

---

## 🏗️ 框架结构

### 14个核心模块

| 模块 | 说明 | 关键输出 |
|------|------|---------|
| **核心机会与风险** | 机会/风险快照 | 核心机会、关键风险 |
| **宏观环境** | 政治/经济/社会/技术分析 | 环境评分、核心判断 |
| **云市场** | 市场规模与增速 | IaaS/PaaS/SaaS细分、客户画像 |
| **竞争分析** | 竞争格局与机会 | 市场结构、进入壁垒、差异化机会 |
| **厂商对比** | 主要玩家对比表 | 核心优势、战略定位、市场份额 |
| **厂商详情** | 重点厂商深度分析 | SWOT分析、竞争策略 |
| **重点行业** | 目标行业分析 | 云采用阶段、合规复杂度、战略优先级 |
| **营商环境** | 国家关系/政策/合规 | 风险等级、缓解措施 |
| **运营就绪** | 基础设施/人才/生态 | 可行性评分、本地合作伙伴 |
| **GTM策略** | 市场进入策略 | 分阶段路线图、产品/渠道/营销策略 |
| **财务预测** | 3-5年财务模型 | 收入预测、投资需求、盈亏平衡点 |
| **风险评估** | 关键风险识别 | 风险矩阵、缓解措施、责任方 |
| **战略结论** | 明确建议 | 进入/观望/放弃 + 后续行动 |
| **数据来源** | 信息来源清单 | 可追溯性与可靠性评级 |

---

## 📂 项目结构

```
codex/
├── index.html              # 主页面
├── assets/
│   ├── app.js             # 入口逻辑
│   ├── styles.css         # 样式系统（含打印样式）
│   └── modules/           # 功能模块（可扩展）
│       ├── config.js      # 导航与配置
│       ├── data.js        # 数据加载
│       ├── dom.js         # DOM工具
│       ├── charts.js      # 轻量图表（SVG）
│       └── sections.js    # 各模块渲染器
├── data/
│   ├── manifest.json      # 国家清单配置
│   ├── template.json      # 新市场模板
│   └── indonesia.json     # 印尼完整示例
├── scripts/
│   └── country-tools.js   # 数据校验器/模板生成器
└── PROJECT_GUIDE.md       # 本文档
```

---

## 🚀 快速开始

### 1. 本地运行

```bash
# 启动本地服务器
cd codex
python3 -m http.server 8000

# 访问
open http://localhost:8000
```

### 2. 添加新市场

#### Step 1: 生成结构骨架
```bash
node scripts/country-tools.js scaffold vietnam 越南
```

#### Step 2: 填充数据
按照模板中的TODO提示,填充各模块数据:

```json
{
  "country": {
    "name": "越南",
    "slug": "vietnam",
    "region": "东南亚",
    "official": "越南社会主义共和国",
    "languages": ["越南语", "英语"],
    "timezone": "UTC+7",
    "currency": "VND"
  },
  "executiveSummary": {
    "marketPriority": "P1",
    "entryMode": "独立设点",
    ...
  }
}
```

#### Step 3: 更新manifest
`scaffold` 会自动更新 `data/manifest.json`。如果手动调整,请确保:

```json
{
  "default": "indonesia",
  "countries": [
    { "name": "印尼", "slug": "indonesia" },
    { "name": "越南", "slug": "vietnam" }
  ]
}
```

#### Step 4: 预览
刷新浏览器,在国家选择下拉框中切换到新市场。

#### Step 5: 校验数据
```bash
node scripts/country-tools.js validate
node scripts/country-tools.js validate --strict
```

---

## 📊 数据填充指南

### 必填模块 (最小可行报告)

1. **country** - 国家基础信息
2. **executiveSummary** - 核心机会与风险
3. **macro** - 宏观环境
4. **cloudMarket** - 云市场分析
5. **conclusion** - 战略结论

### 建议填充顺序

```
宏观环境 → 云市场 → 竞争分析 → 重点行业 
→ 营商环境 → 运营就绪 → GTM策略 → 财务预测 
→ 风险评估 → 机会与风险 → 结论
```

**提示**: 先完成基础调研,再补充战略模块,最后撰写摘要与结论。

---

## 🎨 样式定制

### 品牌色修改

编辑 `assets/styles.css`:

```css
:root {
  --ink: #0e1a1a;        /* 主文本色 */
  --accent: #0b6e4f;     /* 强调色1 (绿) */
  --accent-2: #d99b5e;   /* 强调色2 (橙) */
  --accent-3: #2f4b7c;   /* 强调色3 (蓝) */
  --danger: #8c2f39;     /* 风险红 */
}
```

### 响应式断点

- 桌面端: 默认布局
- 平板端: `@media (max-width: 960px)` - 单列布局
- 打印: `@media print` - 优化A4输出

---

## 📈 数据来源标准

### 可靠性评级

| 等级 | 说明 | 示例 |
|------|------|------|
| **A** | 官方/一级数据 | 政府统计局、央行、Gartner/IDC |
| **B** | 行业报告/二手研究 | Statista、eMarketer、行业协会 |
| **C** | 媒体报道/推算 | 科技媒体、专家访谈、市场估算 |

### 数据来源示例

```json
"sources": [
  {
    "title": "云市场规模",
    "links": [
      {
        "label": "Statista Public Cloud Indonesia 2025",
        "url": "https://www.statista.com/outlook/...",
        "date": "2025-01",
        "reliability": "A"
      }
    ]
  }
]
```

### 轻量图表配置

支持 `bar`（默认）与 `line` 两种类型，无需外部库:

```json
"chart": {
  "title": "云市场结构（2025E）",
  "type": "bar",
  "unit": "US$bn",
  "labels": ["IaaS", "PaaS", "SaaS"],
  "values": [1.08, 0.78, 1.62],
  "valuePrecision": 2
}
```

---

## 🔧 高级功能

### 1. 多市场对比视图 (规划中)

支持雷达图对比多个市场的:
- 市场潜力
- 合规友好度
- 成本竞争力
- 人才供给
- 基础设施

### 2. 数据版本管理

在 `appendix.changelog` 中记录版本变更:

```json
"appendix": {
  "changelog": [
    {
      "version": "2.0",
      "date": "2026-02-10",
      "changes": [
        "新增GTM策略模块",
        "更新印尼合规政策",
        "调整市场规模预测"
      ]
    }
  ]
}
```

### 3. 导出与分享

- **PDF导出**: 点击"导出PDF"按钮,使用浏览器打印功能
- **URL分享**: `?country=vietnam` 参数指定默认市场
- **嵌入**: 可通过iframe嵌入内部系统

---

## 🎯 最佳实践

### 数据质量

✅ **DO**:
- 标注数据来源与更新日期
- 使用多源交叉验证
- 明确假设与推算方法
- 量化评分(1-5分、高中低)

❌ **DON'T**:
- 不要使用过时数据(>2年)
- 不要省略关键假设
- 不要主观判断无依据
- 不要忽略负面信息

### 报告撰写

✅ **DO**:
- 核心判断控制在1-2句话
- 先结论后论据
- 使用对比与基准
- 提供可执行建议

❌ **DON'T**:
- 不要长篇叙事
- 不要模糊表述("可能"、"也许")
- 不要缺少量化指标
- 不要提供无法验证的建议

---

## 🤝 贡献指南

### 新增模块

1. 在 `data/template.json` 中定义数据结构
2. 在 `assets/app.js` 中添加 `renderXXX()` 函数
3. 在 `navConfig` 中注册导航项
4. 在 `assets/styles.css` 中添加样式
5. 更新本文档

### Bug反馈

请提供:
- 浏览器版本
- 复现步骤
- 预期 vs 实际结果
- 控制台错误截图

---

## 📚 参考资料

### 调研方法论
- [McKinsey Market Entry Framework](https://www.mckinsey.com)
- [Gartner Cloud Market Analysis](https://www.gartner.com)
- [世界银行营商环境报告](https://www.doingbusiness.org)

### 数据来源
- 宏观数据: 世界银行、IMF、各国统计局
- 云市场: Gartner、IDC、Statista
- 合规政策: DLA Piper、Baker McKenzie
- 行业动态: TechCrunch、Tech in Asia

---

## 📄 许可证

本框架为内部战略工具,仅供授权团队使用。

---

## 🆘 常见问题

**Q: 如何处理数据缺失?**
A: 使用 "TODO" 占位,标注缺失原因,后续补充。

**Q: 财务预测精度要求?**
A: Year 1 误差<20%, Year 2-3 误差<30%,提供敏感性分析。

**Q: 多久更新一次?**
A: 核心市场季度更新,观望市场半年更新。

**Q: 如何确保数据安全?**
A: 敏感数据脱敏,避免客户具名,内网部署。

---

## 📞 联系方式

- **技术支持**: tech-support@company.com
- **内容建议**: strategy-team@company.com
- **紧急问题**: 企业微信 @战略分析团队

---

*最后更新: 2026-02-10*
