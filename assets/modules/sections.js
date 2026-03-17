import { getNavItem } from "./config.js";
import { el, createSection, renderTable } from "./dom.js";
import { renderChartCard } from "./charts.js";

const sectionMeta = (id) => getNavItem(id) || { title: id, prefix: "" };

const createSectionById = (id, extraClass) => {
  const meta = sectionMeta(id);
  return createSection(id, meta.title, meta.prefix, extraClass);
};

const renderStats = (stats) => {
  const wrap = el("div", "stats");
  stats.forEach((item) => {
    const card = el("div", "stat");
    const value = el("strong", null, item.value);
    const label = el("span", null, item.label);
    card.append(value, label);
    if (item.trend) {
      const trend = el("span", "stat-trend", item.trend);
      card.append(trend);
    }
    if (item.benchmark) {
      const bench = el("span", "stat-benchmark", item.benchmark);
      card.append(bench);
    }
    wrap.append(card);
  });
  return wrap;
};

const renderCard = (item, className = "card") => {
  const card = el("div", className);
  const title = el("h3", null, item.title);
  card.append(title);
  if (item.paragraphs) {
    item.paragraphs.forEach((text, index) => {
      const p = el("p", null, text);
      if (index > 0) p.style.marginTop = "10px";
      card.append(p);
    });
  }
  if (item.bullets) {
    const ul = el("ul");
    item.bullets.forEach((bullet) => {
      const li = el("li", null, bullet);
      ul.append(li);
    });
    card.append(ul);
  }
  if (item.badges) {
    const badgeWrap = el("div", "badge-row");
    item.badges.forEach((badgeText) => badgeWrap.append(el("span", "badge", badgeText)));
    card.append(badgeWrap);
  }
  if (item.core) {
    const callout = el("div", "callout", item.core);
    callout.style.marginTop = "12px";
    card.append(callout);
  }
  if (item.meta) {
    const meta = el("div", "card-meta", item.meta);
    card.append(meta);
  }
  return card;
};

const FILTER_ALL = "全部";

const normalizeFilterValue = (value) => (value ?? "").toString().trim();

const resolveOutboundValue = (value) => {
  if (value === true) return "出海";
  if (value === false) return "本地";
  return normalizeFilterValue(value);
};

const formatNumber = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  return Math.round(num).toLocaleString("en-US");
};

const buildFilterOptions = (values, fallback) => {
  const cleaned = (values || [])
    .map((val) => normalizeFilterValue(val))
    .filter((val) => val);
  const unique = Array.from(new Set(cleaned));
  if (!unique.length) return fallback;
  return [FILTER_ALL, ...unique];
};

const buildFilterGroup = (labelText, options) => {
  const wrap = el("div", "filter-group");
  const label = el("label", null, labelText);
  const select = el("select");
  options.forEach((opt) => {
    const option = el("option");
    option.value = opt;
    option.textContent = opt;
    select.append(option);
  });
  wrap.append(label, select);
  return { wrap, select };
};

const findPrefixedValue = (items, prefix) => {
  if (!items || !items.length) return "";
  const found = items.find((item) => typeof item === "string" && item.startsWith(prefix));
  if (!found) return "";
  return found.replace(prefix, "").trim();
};

const filterModalDetails = (details) => {
  if (!details || !details.length) return [];
  const blocked = ["发行商:", "类别:", "行业链路:", "数据期:", "客户名:"];
  return details.filter((item) => {
    if (typeof item !== "string") return false;
    return !blocked.some((prefix) => item.startsWith(prefix));
  });
};

const ensureInfoModal = () => {
  let modal = document.getElementById("infoModal");
  if (modal) return modal;
  modal = el("div", "info-modal");
  modal.id = "infoModal";
  const panel = el("div", "info-panel");
  const close = el("button", "info-close", "关闭");
  const title = el("h3", "info-title");
  const summary = el("p", "info-summary");
  const extra = el("div", "info-extra");
  const news = el("div", "info-news");
  const sources = el("div", "info-sources");
  panel.append(close, title, summary, extra, news, sources);
  modal.append(panel);
  document.body.append(modal);

  const closeModal = () => {
    modal.classList.remove("open");
    document.body.classList.remove("modal-open");
  };

  close.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
  return modal;
};

const openInfoModal = ({ title, summary, extra, sources, news }) => {
  const modal = ensureInfoModal();
  const panel = modal.querySelector(".info-panel");
  const titleEl = modal.querySelector(".info-title");
  const summaryEl = modal.querySelector(".info-summary");
  const extraEl = modal.querySelector(".info-extra");
  const sourcesEl = modal.querySelector(".info-sources");
  const newsEl = modal.querySelector(".info-news");

  titleEl.textContent = title || "详情";
  summaryEl.textContent = summary || "暂无简介。";

  extraEl.innerHTML = "";
  if (extra && extra.length) {
    const ul = el("ul");
    extra.forEach((item) => ul.append(el("li", null, item)));
    extraEl.append(ul);
  }

  sourcesEl.innerHTML = "";
  if (sources && sources.length) {
    const label = el("div", "info-sources-title", "来源");
    const ul = el("ul");
    sources.forEach((source) => {
      const li = el("li");
      const a = el("a", null, source.label || source.url || "来源");
      a.href = source.url;
      a.target = "_blank";
      a.rel = "noreferrer";
      li.append(a);
      ul.append(li);
    });
    sourcesEl.append(label, ul);
  }

  newsEl.innerHTML = "";
  if (news && news.length) {
    const label = el("div", "info-news-title", "最新动态");
    const ul = el("ul");
    news.forEach((item) => {
      const li = el("li");
      const header = el("div", "info-news-header");
      const titleSpan = el("span", "info-news-item-title", item.title || "动态");
      const dateSpan = el("span", "info-news-date", item.date || "");
      header.append(titleSpan, dateSpan);
      li.append(header);
      if (item.summary) {
        li.append(el("p", "info-news-summary", item.summary));
      }
      if (item.url) {
        const link = el("a", "info-news-link", item.source || "来源");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noreferrer";
        li.append(link);
      }
      ul.append(li);
    });
    newsEl.append(label, ul);
  }

  modal.classList.add("open");
  document.body.classList.add("modal-open");
  panel.scrollTop = 0;
};

const buildFilterableGrid = ({ items, emptyText, industryOptions, outboundOptions }) => {
  const container = el("div");
  const filterBar = el("div", "filter-bar");
  const industryGroup = buildFilterGroup("by 行业", industryOptions);
  const outboundGroup = buildFilterGroup("by 出海", outboundOptions);
  filterBar.append(industryGroup.wrap, outboundGroup.wrap);
  container.append(filterBar);

  const scrollBody = el("div", "scroll-body");
  const grid = el("div", "grid grid-2");
  if (!items.length) {
    grid.append(el("div", "empty-state", emptyText));
    scrollBody.append(grid);
    container.append(scrollBody);
    return { container, grid, scrollBody };
  }

  const cards = [];
  items.forEach((item) => {
    const industry = normalizeFilterValue(item.industry);
    const industryPath = normalizeFilterValue(item.industryPath);
    const outbound = resolveOutboundValue(item.outbound);
    const card = el("div", "card");
    card.append(el("h3", null, item.name || item.title || "TODO"));
    if (item.description) {
      card.append(el("p", null, item.description));
    }
    const metrics = item.metrics || {};
    const metricValues = [
      { label: "MAU", value: metrics.mau ?? item.mau, unit: "人/月" },
      { label: "下载", value: metrics.downloads ?? item.downloads, unit: "次/月" },
      { label: "收入", value: metrics.revenue ?? item.revenue, unit: "万美金/月" }
    ];
    if (metricValues.some((m) => m.value !== undefined && m.value !== null && m.value !== "")) {
      const row = el("div", "metric-row");
      metricValues.forEach((metric) => {
        if (metric.value === undefined || metric.value === null || metric.value === "") return;
        const block = el("div", "metric");
        block.append(el("span", null, metric.label));
        block.append(el("strong", null, formatNumber(metric.value)));
        block.append(el("em", "metric-unit", metric.unit || ""));
        row.append(block);
      });
      card.append(row);
    }
    if (item.highlights && item.highlights.length) {
      const ul = el("ul");
      item.highlights.forEach((h) => ul.append(el("li", null, h)));
      card.append(ul);
    }
    if (item.details && item.details.length) {
      const details = el("details", "card-details");
      const summary = el("summary", null, "更多信息");
      const list = el("ul");
      item.details.forEach((detail) => list.append(el("li", null, detail)));
      details.append(summary, list);
      card.append(details);
    }
    const metaIndustry = industryPath || industry || "—";
    const meta = `行业：${metaIndustry}｜出海：${outbound || "—"}`;
    card.append(el("div", "card-meta", meta));
    card.dataset.industry = industry;
    card.dataset.outbound = outbound;
    cards.push(card);
    grid.append(card);
  });

  const applyFilters = () => {
    const industryValue = industryGroup.select.value;
    const outboundValue = outboundGroup.select.value;
    cards.forEach((card) => {
      const matchIndustry = industryValue === FILTER_ALL || card.dataset.industry === industryValue;
      const matchOutbound = outboundValue === FILTER_ALL || card.dataset.outbound === outboundValue;
      card.style.display = matchIndustry && matchOutbound ? "" : "none";
    });
  };

  industryGroup.select.addEventListener("change", applyFilters);
  outboundGroup.select.addEventListener("change", applyFilters);
  applyFilters();

  scrollBody.append(grid);
  container.append(scrollBody);
  return { container, grid, scrollBody };
};

const buildFilterableTable = ({
  items,
  emptyText,
  industryOptions,
  outboundOptions,
  headers,
  rowBuilder,
  onNameClick,
  nameIndex = 0
}) => {
  const container = el("div");
  const filterBar = el("div", "filter-bar");
  const industryGroup = buildFilterGroup("by 行业", industryOptions);
  const outboundGroup = buildFilterGroup("by 出海", outboundOptions);
  filterBar.append(industryGroup.wrap, outboundGroup.wrap);
  container.append(filterBar);

  const scrollBody = el("div", "scroll-body");
  if (!items.length) {
    scrollBody.append(el("div", "empty-state", emptyText));
    container.append(scrollBody);
    return { container, scrollBody };
  }

  const tableWrap = el("div", "table-scroll");
  const table = renderTable(headers, []);
  const tbody = table.querySelector("tbody");
  const rows = [];

  items.forEach((item) => {
    const industry = normalizeFilterValue(item.industry);
    const outbound = resolveOutboundValue(item.outbound);
    const tr = el("tr");
    const cells = rowBuilder(item);
    cells.forEach((cell, idx) => {
      if (idx === nameIndex && onNameClick) {
        const button = el("button", "row-link", cell || "—");
        button.type = "button";
        button.addEventListener("click", () => onNameClick(item));
        const td = el("td");
        td.append(button);
        tr.append(td);
      } else {
        tr.append(el("td", null, cell));
      }
    });
    tr.dataset.industry = industry;
    tr.dataset.outbound = outbound;
    rows.push(tr);
    tbody.append(tr);
  });

  const applyFilters = () => {
    const industryValue = industryGroup.select.value;
    const outboundValue = outboundGroup.select.value;
    rows.forEach((tr) => {
      const matchIndustry = industryValue === FILTER_ALL || tr.dataset.industry === industryValue;
      const matchOutbound = outboundValue === FILTER_ALL || tr.dataset.outbound === outboundValue;
      const visible = matchIndustry && matchOutbound;
      tr.style.display = visible ? "" : "none";
    });
  };

  industryGroup.select.addEventListener("change", applyFilters);
  outboundGroup.select.addEventListener("change", applyFilters);
  applyFilters();

  tableWrap.append(table);
  scrollBody.append(tableWrap);
  container.append(scrollBody);
  return { container, scrollBody };
};

export const renderOpportunityRisk = (data) => {
  if (!data.executiveSummary) return null;
  const section = createSectionById("signals");

  const grid = el("div", "grid grid-2");

  const oppCard = el("div", "card");
  const oppTitle = el("h3", null, "核心机会");
  oppTitle.style.color = "var(--accent)";
  oppCard.append(oppTitle);
  const oppList = el("ul", "summary-list");
  (data.executiveSummary.keyOpportunities || []).forEach((opp) => {
    oppList.append(el("li", null, opp));
  });
  oppCard.append(oppList);

  const riskCard = el("div", "card");
  const riskTitle = el("h3", null, "关键风险");
  riskTitle.style.color = "var(--danger)";
  riskCard.append(riskTitle);
  const riskList = el("ul", "summary-list");
  (data.executiveSummary.criticalRisks || []).forEach((risk) => {
    riskList.append(el("li", null, risk));
  });
  riskCard.append(riskList);

  grid.append(oppCard, riskCard);
  section.append(grid);
  return section;
};

export const renderMacro = (data) => {
  const section = createSectionById("macro");
  section.append(renderStats(data.macro.stats));
  const grid = el("div", "grid grid-2");
  data.macro.cards.forEach((item) => {
    grid.append(renderCard(item, "card"));
  });
  grid.style.marginTop = "18px";
  section.append(grid);
  return section;
};

export const renderCloudMarket = (data) => {
  const section = createSectionById("cloud-market");

  if (data.cloudMarket.overview) {
    const overview = data.cloudMarket.overview;
    const overviewCard = renderCard({
      title: "市场概览",
      bullets: [
        `总规模：${overview.totalMarketSize || "TODO"}`,
        `CAGR：${overview.cagr || "TODO"}`,
        `渗透率：${overview.penetrationRate || "TODO"}`,
        `成熟度：${overview.maturityStage || "TODO"}`
      ]
    }, "card");
    section.append(overviewCard);
  }

  const grid = el("div", "grid grid-3");
  data.cloudMarket.cards.forEach((item) => {
    const card = el("div", "card cloud-card");
    const tag = el("div", "tag", item.tag);
    const title = el("h3", null, "市场规模");
    const size = el("p");
    const sizeStrong = el("strong", null, item.marketSize);
    size.append(sizeStrong);
    const cagr = el("p", null, `CAGR：${item.cagr}`);
    cagr.style.marginTop = "8px";
    const features = el("p", null, `核心特征：${item.features}`);
    features.style.marginTop = "10px";
    const trend = el("p", null, `发展趋势：${item.trend}`);
    trend.style.marginTop = "10px";
    const shape = el("p", null, `云形态判断：${item.shape}`);
    shape.style.marginTop = "10px";
    card.append(tag, title, size, cagr, features, trend, shape);
    if (item.shareByType) {
      const shareText = Object.entries(item.shareByType)
        .map(([key, value]) => `${key}:${value}`)
        .join(" ");
      const share = el("p", null, `形态占比：${shareText}`);
      share.style.marginTop = "10px";
      card.append(share);
    }
    if (item.topUseCases && item.topUseCases.length) {
      const useCases = el("p", null, `主要场景：${item.topUseCases.join("、")}`);
      useCases.style.marginTop = "10px";
      card.append(useCases);
    }
    grid.append(card);
  });
  section.append(grid);

  if (data.cloudMarket.customerSegments && data.cloudMarket.customerSegments.length) {
    const segmentGrid = el("div", "grid grid-2");
    data.cloudMarket.customerSegments.forEach((segment) => {
      segmentGrid.append(
        renderCard({
          title: segment.segment,
          bullets: [
            `规模占比：${segment.size || "TODO"}`,
            `特征：${segment.characteristics || "TODO"}`,
            `痛点：${(segment.painPoints || []).join("、") || "TODO"}`,
            `采购标准：${(segment.buyingCriteria || []).join("、") || "TODO"}`
          ]
        })
      );
    });
    segmentGrid.style.marginTop = "16px";
    section.append(segmentGrid);
  }

  if (data.cloudMarket.pricingSensitivity) {
    const pricing = data.cloudMarket.pricingSensitivity;
    const pricingCard = renderCard({
      title: "价格敏感度",
      bullets: [
        `敏感度：${pricing.level || "TODO"}`,
        `对标全球：${pricing.benchmarkVsGlobal || "TODO"}`,
        `付款偏好：${(pricing.paymentPreferences || []).join("、") || "TODO"}`
      ]
    }, "card");
    pricingCard.style.marginTop = "16px";
    section.append(pricingCard);
  }

  if (data.cloudMarket.note) {
    const callout = el("div", "callout", data.cloudMarket.note);
    callout.style.marginTop = "16px";
    section.append(callout);
  }

  if (data.cloudMarket.chart) {
    const chartCard = renderChartCard(data.cloudMarket.chart);
    chartCard.style.marginTop = "16px";
    section.append(chartCard);
  }

  if (data.cloudMarket.marketShare && data.cloudMarket.marketShare.categories) {
    const share = data.cloudMarket.marketShare;
    const grid = el("div", "grid grid-2");
    const precision = Number.isFinite(share.valuePrecision) ? share.valuePrecision : 2;
    (share.categories || []).forEach((category) => {
      const title = share.unit ? `${category.title}（单位：${share.unit}）` : category.title;
      const card = el("div", "card");
      card.append(el("h3", null, title));
      const headers = ["排名", "厂商", "规模", ""];
      const rows = (category.entries || []).map((entry, index) => {
        const value =
          typeof entry.value === "number" ? entry.value.toFixed(precision) : entry.value || "—";
        const local = entry.local ? "本土" : "";
        return [`${index + 1}`, entry.name, value, local];
      });
      const table = renderTable(headers, rows);
      table.classList.add("market-share-table");
      card.append(table);
      if (share.source || share.fx) {
        const meta = share.source ? `来源：${share.source}${share.fx ? `｜${share.fx}` : ""}` : share.fx;
        card.append(el("div", "card-meta", meta));
      }
      grid.append(card);
    });
    grid.style.marginTop = "16px";
    section.append(grid);
  }
  return section;
};

export const renderCompetitiveAnalysis = (data) => {
  if (!data.competitiveAnalysis) return null;
  const section = createSectionById("competitive");

  const grid = el("div", "grid grid-2");

  const card1 = el("div", "card");
  card1.innerHTML = `
    <h3>市场结构</h3>
    <p>${data.competitiveAnalysis.marketStructure || "TODO"}</p>
    <h3 style="margin-top:16px">进入壁垒</h3>
    <p><strong>壁垒高度：</strong>${data.competitiveAnalysis.entryBarriers?.level || "TODO"}</p>
  `;
  if (data.competitiveAnalysis.entryBarriers?.factors) {
    const ul = el("ul");
    data.competitiveAnalysis.entryBarriers.factors.forEach((f) => ul.append(el("li", null, f)));
    card1.append(ul);
  }

  const card2 = el("div", "card");
  const h3 = el("h3", null, "差异化机会");
  card2.append(h3);
  if (data.competitiveAnalysis.differentiationOpportunities) {
    data.competitiveAnalysis.differentiationOpportunities.forEach((opp) => {
      const oppCard = el("div", "mini-card");
      oppCard.innerHTML = `
        <strong>${opp.area}</strong> <span class="badge">${opp.difficulty}</span>
        <p style="margin-top:6px">${opp.description}</p>
      `;
      card2.append(oppCard);
    });
  }

  grid.append(card1, card2);
  section.append(grid);

  if (data.competitiveAnalysis.partnershipLandscape && data.competitiveAnalysis.partnershipLandscape.length) {
    const partnerGrid = el("div", "grid grid-2");
    data.competitiveAnalysis.partnershipLandscape.forEach((partner) => {
      partnerGrid.append(
        renderCard(
          {
            title: partner.partnerType || "合作生态",
            bullets: [
              `关键玩家：${(partner.keyPlayers || []).join("、") || "TODO"}`,
              `重要性：${partner.importance || "TODO"}`
            ]
          },
          "card"
        )
      );
    });
    partnerGrid.style.marginTop = "16px";
    section.append(partnerGrid);
  }
  return section;
};

export const renderVendorsTable = (data) => {
  const section = createSectionById("vendors");
  section.append(renderTable(data.vendorsTable.headers, data.vendorsTable.rows));
  return section;
};

export const renderVendors = (data) => {
  const section = createSectionById("deep-dive");
  const grid = el("div", "grid grid-2");
  data.vendors.forEach((item) => {
    const card = renderCard(item, "card vendor-card");
    if (item.swot) {
      const swot = el("div", "swot-grid");
      const addSwot = (title, items) => {
        const swotCard = el("div", "swot-card");
        swotCard.append(el("strong", null, title));
        const ul = el("ul");
        (items || []).forEach((val) => ul.append(el("li", null, val)));
        swotCard.append(ul);
        swot.append(swotCard);
      };
      addSwot("优势", item.swot.strengths);
      addSwot("劣势", item.swot.weaknesses);
      addSwot("机会", item.swot.opportunities);
      addSwot("威胁", item.swot.threats);
      card.append(swot);
    }
    if (item.fullSpan) {
      card.classList.add("full-span");
    }
    grid.append(card);
  });
  section.append(grid);
  return section;
};

export const renderIndustries = (data) => {
  const section = createSectionById("industries");
  const grid = el("div", "grid grid-3");
  data.industries.forEach((item) => {
    const badges = [];
    if (item.marketSize) badges.push(`规模：${item.marketSize}`);
    if (item.growth) badges.push(`增速：${item.growth}`);
    if (item.cloudAdoption) badges.push(`云采用：${item.cloudAdoption}`);
    if (item.regulatoryComplexity) badges.push(`合规：${item.regulatoryComplexity}`);
    if (item.competitiveIntensity) badges.push(`竞争：${item.competitiveIntensity}`);
    if (item.strategicPriority) badges.push(`优先级：${item.strategicPriority}`);
    const card = renderCard({ ...item, badges }, "card industry-card");
    grid.append(card);
  });
  section.append(grid);
  return section;
};

export const renderHotApps = (data) => {
  const section = createSectionById("hot-apps");
  section.classList.add("scroll-section");
  const hotApps = data.hotApps || {};
  const items = hotApps.items || [];
  const industryFallback = [FILTER_ALL];
  const outboundFallback = [FILTER_ALL, "出海", "本地"];
  const industryOptions = buildFilterOptions(
    hotApps.filters?.industries || items.map((item) => item.industry),
    industryFallback
  );
  const outboundOptions = buildFilterOptions(
    hotApps.filters?.outbound || items.map((item) => resolveOutboundValue(item.outbound)),
    outboundFallback
  );
  const headers = [
    "应用",
    "MAU(人/月)",
    "下载(次/月)",
    "收入(万美金/月)",
    "MAU同比",
    "发行商",
    "类别",
    "一级行业",
    "二级行业",
    "三级行业",
    "四级行业",
    "五级行业",
    "出海",
    "数据期"
  ];
  const { container } = buildFilterableTable({
    items,
    emptyText: "热门应用待补充。",
    industryOptions,
    outboundOptions,
    headers,
    rowBuilder: (item) => {
      const industryPath = item.industryPath || findPrefixedValue(item.details, "行业链路:");
      const levelValues = (industryPath || "")
        .split("/")
        .map((part) => part.trim())
        .filter(Boolean)
        .reduce((acc, part) => {
          const idx = part.indexOf(":");
          if (idx > -1) {
            const key = part.slice(0, idx).trim();
            const value = part.slice(idx + 1).trim();
            acc[key] = value;
          }
          return acc;
        }, {});
      const yoy = findPrefixedValue(item.highlights, "MAU同比:");
      const publisher = findPrefixedValue(item.details, "发行商:");
      const category = findPrefixedValue(item.details, "类别:");
      const period = findPrefixedValue(item.details, "数据期:");
      return [
        item.name || "—",
        formatNumber(item.metrics?.mau ?? item.mau),
        formatNumber(item.metrics?.downloads ?? item.downloads),
        formatNumber(item.metrics?.revenue ?? item.revenue),
        yoy || "—",
        publisher || "—",
        category || "—",
        levelValues["一级行业"] || "—",
        levelValues["二级行业"] || "—",
        levelValues["三级行业"] || "—",
        levelValues["四级行业"] || "—",
        levelValues["五级行业"] || "—",
        resolveOutboundValue(item.outbound) || "—",
        period || "—"
      ];
    },
    onNameClick: (item) => {
      const summary = item.summary || item.description || "暂无简介。";
      const extra = filterModalDetails(item.details);
      openInfoModal({
        title: item.name || "详情",
        summary,
        extra,
        sources: item.summarySources || [],
        news: item.news || []
      });
    }
  });
  section.append(container);
  return section;
};

export const renderTopCustomers = (data) => {
  const section = createSectionById("top-customers");
  section.classList.add("scroll-section");
  const topCustomers = data.topCustomers || {};
  const items = topCustomers.items || [];
  const industryFallback = [FILTER_ALL];
  const outboundFallback = [FILTER_ALL, "出海", "本地"];
  const industryOptions = buildFilterOptions(
    topCustomers.filters?.industries || items.map((item) => item.industry),
    industryFallback
  );
  const outboundOptions = buildFilterOptions(
    topCustomers.filters?.outbound || items.map((item) => resolveOutboundValue(item.outbound)),
    outboundFallback
  );
  const headers = [
    "客户",
    "MAU(人/月)",
    "下载(次/月)",
    "收入(万美金/月)",
    "MAU同比",
    "应用数",
    "类别",
    "一级行业",
    "二级行业",
    "三级行业",
    "四级行业",
    "五级行业",
    "出海",
    "数据期"
  ];
  const { container } = buildFilterableTable({
    items,
    emptyText: "Top客户待补充。",
    industryOptions,
    outboundOptions,
    headers,
    rowBuilder: (item) => {
      const industryPath = item.industryPath || findPrefixedValue(item.details, "行业链路:");
      const levelValues = (industryPath || "")
        .split("/")
        .map((part) => part.trim())
        .filter(Boolean)
        .reduce((acc, part) => {
          const idx = part.indexOf(":");
          if (idx > -1) {
            const key = part.slice(0, idx).trim();
            const value = part.slice(idx + 1).trim();
            acc[key] = value;
          }
          return acc;
        }, {});
      const yoy = findPrefixedValue(item.highlights, "MAU同比:");
      const appCount = findPrefixedValue(item.highlights, "应用数:");
      const category = findPrefixedValue(item.details, "类别:");
      const period = findPrefixedValue(item.details, "数据期:") || findPrefixedValue(item.highlights, "数据期:");
      return [
        item.name || "—",
        formatNumber(item.metrics?.mau ?? item.mau),
        formatNumber(item.metrics?.downloads ?? item.downloads),
        formatNumber(item.metrics?.revenue ?? item.revenue),
        yoy || "—",
        appCount || "—",
        category || "—",
        levelValues["一级行业"] || "—",
        levelValues["二级行业"] || "—",
        levelValues["三级行业"] || "—",
        levelValues["四级行业"] || "—",
        levelValues["五级行业"] || "—",
        resolveOutboundValue(item.outbound) || "—",
        period || "—"
      ];
    },
    onNameClick: (item) => {
      const summary = item.summary || item.description || "暂无简介。";
      const extra = filterModalDetails(item.details);
      openInfoModal({
        title: item.name || "详情",
        summary,
        extra,
        sources: item.summarySources || [],
        news: item.news || []
      });
    }
  });
  section.append(container);
  return section;
};

export const renderBusiness = (data) => {
  const section = createSectionById("business");
  const topCardsCount = data.business.topCards || 2;
  const tableAfterIndex =
    typeof data.business.tableAfterIndex === "number" ? data.business.tableAfterIndex : null;
  const cards = data.business.cards || [];
  const firstGroup = cards.slice(0, topCardsCount);
  const middleCards = [];
  const bottomCards = [];

  cards.slice(topCardsCount).forEach((item, index) => {
    const actualIndex = index + topCardsCount;
    if (tableAfterIndex !== null && actualIndex > tableAfterIndex) {
      bottomCards.push(item);
    } else {
      middleCards.push(item);
    }
  });

  if (firstGroup.length) {
    const gridTop = el("div", "grid grid-2");
    firstGroup.forEach((item) => {
      const card = renderCard(item, "card policy-card");
      if (item.risk || item.mitigation) {
        const meta = el("div", "card-meta", `风险：${item.risk || "TODO"}｜缓解：${item.mitigation || "TODO"}`);
        card.append(meta);
      }
      gridTop.append(card);
    });
    section.append(gridTop);
  }

  if (middleCards.length) {
    const gridRest = el("div", "grid");
    gridRest.style.marginTop = "18px";
    middleCards.forEach((item) => {
      const card = renderCard(item, "card policy-card");
      if (item.risk || item.mitigation) {
        const meta = el("div", "card-meta", `风险：${item.risk || "TODO"}｜缓解：${item.mitigation || "TODO"}`);
        card.append(meta);
      }
      gridRest.append(card);
    });
    section.append(gridRest);
  }

  if (data.business.industryPolicies) {
    const gridTable = el("div", "grid");
    gridTable.style.marginTop = "18px";
    const card = el("div", "card policy-card");
    const title = el("h3", null, data.business.industryPolicies.title || "行业专项政策（节选）");
    card.append(title);
    card.append(renderTable(data.business.industryPolicies.headers, data.business.industryPolicies.rows));
    gridTable.append(card);
    section.append(gridTable);
  }

  if (bottomCards.length) {
    const gridBottom = el("div", "grid");
    gridBottom.style.marginTop = "18px";
    bottomCards.forEach((item) => {
      const card = renderCard(item, "card policy-card");
      if (item.risk || item.mitigation) {
        const meta = el("div", "card-meta", `风险：${item.risk || "TODO"}｜缓解：${item.mitigation || "TODO"}`);
        card.append(meta);
      }
      gridBottom.append(card);
    });
    section.append(gridBottom);
  }

  if (data.business.geopoliticalFactors) {
    const geop = data.business.geopoliticalFactors;
    const geopCard = renderCard({
      title: "地缘因素",
      bullets: [
        `对美关系：${geop.usTensions || "TODO"}`,
        `对中关系：${geop.chinaTensions || "TODO"}`,
        `数据本地化：${geop.dataLocalization || "TODO"}`,
        `制裁风险：${geop.sanctions || "TODO"}`
      ]
    }, "card policy-card");
    geopCard.style.marginTop = "18px";
    section.append(geopCard);
  }

  return section;
};

export const renderOperationalReadiness = (data) => {
  if (!data.operationalReadiness) return null;
  const section = createSectionById("readiness");

  const grid = el("div", "grid grid-2");

  if (data.operationalReadiness.infrastructure) {
    const card = renderCard({
      title: "基础设施",
      bullets: Object.entries(data.operationalReadiness.infrastructure).map(
        ([k, v]) => `${k}: ${v}`
      )
    }, "card");
    grid.append(card);
  }

  if (data.operationalReadiness.talentPool) {
    const card = renderCard(
      {
        title: "人才供给",
        bullets: [
          `可获得性: ${data.operationalReadiness.talentPool.availability || "TODO"}`,
          `成本水平: ${data.operationalReadiness.talentPool.costLevel || "TODO"}`,
          `技能缺口: ${(data.operationalReadiness.talentPool.skillGaps || []).join(", ") || "TODO"}`
        ]
      },
      "card"
    );
    grid.append(card);
  }

  if (data.operationalReadiness.ecosystem) {
    const eco = data.operationalReadiness.ecosystem;
    const card = renderCard(
      {
        title: "生态与媒介",
        bullets: [
          `政府关系重要性: ${eco.govRelations || "TODO"}`,
          `协会: ${(eco.associations || []).join("、") || "TODO"}`,
          `活动: ${(eco.events || []).join("、") || "TODO"}`,
          `媒体: ${(eco.mediaChannels || []).join("、") || "TODO"}`
        ]
      },
      "card"
    );
    grid.append(card);
  }

  if (grid.children.length) {
    section.append(grid);
  }

  if (data.operationalReadiness.localPartners && data.operationalReadiness.localPartners.length) {
    const partnerGrid = el("div", "grid");
    partnerGrid.style.marginTop = "18px";
    data.operationalReadiness.localPartners.forEach((partner) => {
      partnerGrid.append(
        renderCard({
          title: partner.name,
          bullets: [
            `类型: ${partner.type || "TODO"}`,
            `能力: ${partner.capabilities || "TODO"}`,
            `覆盖: ${partner.coverage || "TODO"}`
          ]
        })
      );
    });
    section.append(partnerGrid);
  }

  return section;
};

export const renderGTMStrategy = (data) => {
  if (!data.gtmStrategy) return null;
  const section = createSectionById("gtm");

  if (data.gtmStrategy.entryPath?.phases) {
    const timeline = el("div", "timeline");
    data.gtmStrategy.entryPath.phases.forEach((phase, idx) => {
      const phaseCard = el("div", "phase-card");
      phaseCard.innerHTML = `
        <div class="phase-header">
          <span class="phase-number">${idx + 1}</span>
          <strong>${phase.phase}</strong>
          <span class="phase-duration">${phase.duration}</span>
        </div>
        <p><strong>目标：</strong>${(phase.objectives || []).join("; ")}</p>
        <p><strong>关键行动：</strong>${(phase.keyActions || []).join("; ")}</p>
      `;
      timeline.append(phaseCard);
    });
    section.append(timeline);
  }

  if (data.gtmStrategy.productStrategy) {
    const product = data.gtmStrategy.productStrategy;
    const card = renderCard(
      {
        title: "产品与本地化",
        bullets: [
          `首批产品：${(product.initialOfferings || []).join("、") || "TODO"}`,
          `定价策略：${product.pricingStrategy || "TODO"}`,
          `本地化：${(product.localizationNeeds || []).join("、") || "TODO"}`
        ]
      },
      "card"
    );
    card.style.marginTop = "18px";
    section.append(card);
  }

  if (data.gtmStrategy.channelStrategy) {
    const channel = data.gtmStrategy.channelStrategy;
    const card = renderCard(
      {
        title: "渠道结构",
        bullets: [
          `直销占比：${channel.direct || "TODO"}`,
          `渠道占比：${channel.channel || "TODO"}`,
          `关键渠道：${(channel.keyChannelTypes || []).join("、") || "TODO"}`
        ]
      },
      "card"
    );
    card.style.marginTop = "18px";
    section.append(card);
  }

  if (data.gtmStrategy.marketingStrategy) {
    const marketing = data.gtmStrategy.marketingStrategy;
    const card = renderCard(
      {
        title: "营销策略",
        bullets: [
          `定位：${marketing.brandPositioning || "TODO"}`,
          `关键信息：${(marketing.keyMessages || []).join("、") || "TODO"}`,
          `渠道：${(marketing.channels || []).join("、") || "TODO"}`,
          `预算：${marketing.budget || "TODO"}`
        ]
      },
      "card"
    );
    card.style.marginTop = "18px";
    section.append(card);
  }

  return section;
};

export const renderFinancialProjection = (data) => {
  if (!data.financialProjection) return null;
  const section = createSectionById("financial");

  if (data.financialProjection.assumptions && data.financialProjection.assumptions.length) {
    const card = renderCard(
      {
        title: "核心假设",
        bullets: data.financialProjection.assumptions
      },
      "card"
    );
    section.append(card);
  }

  if (data.financialProjection.projections) {
    const headers = ["年份", "预计收入", "投资需求", "盈亏平衡"];
    const rows = data.financialProjection.projections.map((p) => [
      p.year,
      p.revenue,
      p.investment,
      p.breakeven ? "是" : "否"
    ]);
    const tableCard = el("div", "card");
    tableCard.append(el("h3", null, "收入预测"));
    tableCard.append(renderTable(headers, rows));
    tableCard.style.marginTop = "16px";
    section.append(tableCard);
  }

  if (data.financialProjection.sensitivityAnalysis) {
    const sa = data.financialProjection.sensitivityAnalysis;
    const card = renderCard(
      {
        title: "敏感性分析",
        bullets: [
          `乐观情景：${sa.bestCase || "TODO"}`,
          `基准情景：${sa.baseCase || "TODO"}`,
          `悲观情景：${sa.worstCase || "TODO"}`
        ]
      },
      "card"
    );
    card.style.marginTop = "16px";
    section.append(card);
  }

  return section;
};

export const renderRiskAssessment = (data) => {
  if (!data.riskAssessment) return null;
  const section = createSectionById("risks");

  if (data.riskAssessment.risks) {
    const headers = ["类别", "描述", "概率", "影响", "缓解措施", "责任方"];
    const rows = data.riskAssessment.risks.map((r) => [
      r.category,
      r.description,
      r.probability,
      r.impact,
      r.mitigation,
      r.owner
    ]);
    section.append(renderTable(headers, rows));
  }

  if (data.riskAssessment.overallRiskScore !== undefined) {
    const scoreCard = el("div", "callout");
    scoreCard.style.marginTop = "16px";
    scoreCard.innerHTML = `<strong>综合风险评分：</strong>${data.riskAssessment.overallRiskScore}/10`;
    section.append(scoreCard);
  }

  return section;
};

export const renderConclusion = (data) => {
  const section = createSectionById("conclusion", "conclusion");
  const p = el("p", null, data.conclusion.text);
  section.append(p);

  if (data.conclusion.recommendation) {
    const rec = el("div", "conclusion-badge");
    rec.innerHTML = `<strong>建议：</strong>${data.conclusion.recommendation}`;
    section.append(rec);
  }

  if (data.conclusion.nextSteps) {
    const steps = el("div", "next-steps");
    const h3 = el("h3", null, "后续行动");
    steps.append(h3);
    const ul = el("ul");
    data.conclusion.nextSteps.forEach((step) => ul.append(el("li", null, step)));
    steps.append(ul);
    section.append(steps);
  }

  if (data.conclusion.decisionCriteria) {
    const criteria = renderCard({
      title: "关键决策条件",
      bullets: data.conclusion.decisionCriteria
    }, "card");
    criteria.style.marginTop = "16px";
    section.append(criteria);
  }

  return section;
};

export const renderSources = (data) => {
  const section = createSectionById("sources", "sources");
  const grid = el("div", "grid");
  data.sources.forEach((group) => {
    const card = el("div", "card");
    const title = el("p", null, group.title);
    card.append(title);
    group.links.forEach((link) => {
      const p = el("p");
      const a = el("a", null, link.label);
      a.href = link.url;
      a.target = "_blank";
      a.rel = "noreferrer";
      p.append(a);
      if (link.date) {
        const date = el("span", "source-meta", ` (${link.date})`);
        p.append(date);
      }
      if (link.reliability) {
        const rel = el("span", `reliability reliability-${link.reliability.toLowerCase()}`, link.reliability);
        p.append(document.createTextNode(" "), rel);
      }
      card.append(p);
    });
    grid.append(card);
  });
  section.append(grid);
  return section;
};

export const renderContent = (data) => {
  return [
    renderMacro(data),
    renderCloudMarket(data),
    renderCompetitiveAnalysis(data),
    renderVendorsTable(data),
    renderVendors(data),
    renderIndustries(data),
    renderHotApps(data),
    renderTopCustomers(data),
    renderBusiness(data),
    renderOperationalReadiness(data),
    renderRiskAssessment(data),
    renderOpportunityRisk(data),
    renderSources(data)
  ].filter(Boolean);
};
