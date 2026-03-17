export const navConfig = [
  { id: "macro", label: "宏观环境", title: "宏观环境分析", prefix: "一" },
  { id: "cloud-market", label: "云市场", title: "云计算市场分析", prefix: "二" },
  { id: "competitive", label: "竞争分析", title: "竞争格局与机会", prefix: "三" },
  { id: "vendors", label: "厂商对比", title: "云厂商竞争格局", prefix: "四" },
  { id: "deep-dive", label: "厂商详情", title: "重点云厂商分析", prefix: "五" },
  { id: "industries", label: "重点行业", title: "目标行业分析", prefix: "六" },
  { id: "hot-apps", label: "热门应用", title: "热门应用", prefix: "七" },
  { id: "top-customers", label: "Top客户", title: "Top客户", prefix: "八" },
  { id: "business", label: "营商环境", title: "营商环境与合规", prefix: "九" },
  { id: "readiness", label: "运营就绪", title: "运营就绪度评估", prefix: "十" },
  { id: "risks", label: "风险评估", title: "风险识别与管理", prefix: "十一" },
  { id: "signals", label: "机会风险", title: "核心机会与风险", prefix: "十二" },
  { id: "sources", label: "来源", title: "数据与政策参考", prefix: "附录" }
];

export const getNavItem = (id) => navConfig.find((item) => item.id === id);

export const defaultChartColors = ["#0b6e4f", "#d99b5e", "#2f4b7c", "#8c2f39", "#7c8d4c"];
