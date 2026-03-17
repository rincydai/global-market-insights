#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const dataDir = path.join(rootDir, "data");
const manifestPath = path.join(dataDir, "manifest.json");
const templatePath = path.join(dataDir, "template.json");

const usage = `\nUsage:\n  node scripts/country-tools.js validate [--strict]\n  node scripts/country-tools.js generate <slug> <country-name> [--force]\n  node scripts/country-tools.js scaffold <slug> <country-name> [--force]\n`;

const readJson = (filePath) => {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
};

const writeJson = (filePath, data) => {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
};

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const ensure = (errors, condition, message) => {
  if (!condition) {
    errors.push(message);
  }
};

const placeholderTokens = ["TODO", "TBD", "待补充"];

const findPlaceholders = (value, path, warnings) => {
  if (typeof value === "string") {
    const normalized = value.trim();
    if (placeholderTokens.some((token) => normalized.includes(token))) {
      warnings.push(`${path}: 包含占位符`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => findPlaceholders(item, `${path}[${index}]`, warnings));
    return;
  }
  if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) => findPlaceholders(item, `${path}.${key}`, warnings));
  }
};

const validateCountry = (data, slug) => {
  const errors = [];
  const warnings = [];

  ensure(errors, data && typeof data === "object", `${slug}: 数据必须是对象`);
  if (!data || typeof data !== "object") return { errors, warnings };

  ensure(errors, data.country && typeof data.country === "object", `${slug}: 缺少 country`);
  if (data.country) {
    ensure(errors, isNonEmptyString(data.country.name), `${slug}: country.name 不能为空`);
    ensure(errors, isNonEmptyString(data.country.slug), `${slug}: country.slug 不能为空`);
  }

  ensure(errors, data.meta && typeof data.meta === "object", `${slug}: 缺少 meta`);
  if (data.meta) {
    ["usage", "version", "scope", "readingTip"].forEach((key) => {
      ensure(errors, isNonEmptyString(data.meta[key]), `${slug}: meta.${key} 不能为空`);
    });
  }

  ensure(errors, data.executiveSummary && typeof data.executiveSummary === "object", `${slug}: 缺少 executiveSummary`);
  if (data.executiveSummary) {
    ["marketPriority", "entryMode", "timeToMarket", "investmentRange", "competitivePosition"].forEach((key) => {
      ensure(errors, isNonEmptyString(data.executiveSummary[key]), `${slug}: executiveSummary.${key} 不能为空`);
    });
    ensure(
      errors,
      Array.isArray(data.executiveSummary.keyOpportunities) && data.executiveSummary.keyOpportunities.length > 0,
      `${slug}: executiveSummary.keyOpportunities 不能为空`
    );
    ensure(
      errors,
      Array.isArray(data.executiveSummary.criticalRisks) && data.executiveSummary.criticalRisks.length > 0,
      `${slug}: executiveSummary.criticalRisks 不能为空`
    );
  }

  ensure(errors, data.macro && typeof data.macro === "object", `${slug}: 缺少 macro`);
  if (data.macro) {
    ensure(errors, Array.isArray(data.macro.stats) && data.macro.stats.length >= 3, `${slug}: macro.stats 至少 3 项`);
    (data.macro.stats || []).forEach((stat, index) => {
      ensure(errors, isNonEmptyString(stat.value), `${slug}: macro.stats[${index}].value 不能为空`);
      ensure(errors, isNonEmptyString(stat.label), `${slug}: macro.stats[${index}].label 不能为空`);
    });

    ensure(errors, Array.isArray(data.macro.cards) && data.macro.cards.length >= 3, `${slug}: macro.cards 至少 3 项`);
    (data.macro.cards || []).forEach((card, index) => {
      ensure(errors, isNonEmptyString(card.title), `${slug}: macro.cards[${index}].title 不能为空`);
      ensure(errors, Array.isArray(card.paragraphs) && card.paragraphs.length > 0, `${slug}: macro.cards[${index}].paragraphs 不能为空`);
      ensure(errors, isNonEmptyString(card.core), `${slug}: macro.cards[${index}].core 不能为空`);
    });
  }

  ensure(errors, data.cloudMarket && typeof data.cloudMarket === "object", `${slug}: 缺少 cloudMarket`);
  if (data.cloudMarket) {
    ensure(errors, Array.isArray(data.cloudMarket.cards) && data.cloudMarket.cards.length >= 3, `${slug}: cloudMarket.cards 至少 3 项`);
    (data.cloudMarket.cards || []).forEach((card, index) => {
      ["tag", "marketSize", "cagr", "features", "trend", "shape"].forEach((key) => {
        ensure(errors, isNonEmptyString(card[key]), `${slug}: cloudMarket.cards[${index}].${key} 不能为空`);
      });
    });
  }

  ensure(errors, data.vendorsTable && typeof data.vendorsTable === "object", `${slug}: 缺少 vendorsTable`);
  if (data.vendorsTable) {
    ensure(errors, Array.isArray(data.vendorsTable.headers) && data.vendorsTable.headers.length > 0, `${slug}: vendorsTable.headers 不能为空`);
    ensure(errors, Array.isArray(data.vendorsTable.rows) && data.vendorsTable.rows.length > 0, `${slug}: vendorsTable.rows 不能为空`);
    (data.vendorsTable.rows || []).forEach((row, index) => {
      ensure(errors, row.length === data.vendorsTable.headers.length, `${slug}: vendorsTable.rows[${index}] 列数不匹配`);
    });
  }

  ensure(errors, Array.isArray(data.vendors) && data.vendors.length > 0, `${slug}: vendors 不能为空`);
  (data.vendors || []).forEach((vendor, index) => {
    ensure(errors, isNonEmptyString(vendor.title), `${slug}: vendors[${index}].title 不能为空`);
    ensure(errors, Array.isArray(vendor.bullets) && vendor.bullets.length > 0, `${slug}: vendors[${index}].bullets 不能为空`);
  });

  ensure(errors, Array.isArray(data.industries) && data.industries.length > 0, `${slug}: industries 不能为空`);
  (data.industries || []).forEach((industry, index) => {
    ensure(errors, isNonEmptyString(industry.title), `${slug}: industries[${index}].title 不能为空`);
    ensure(errors, Array.isArray(industry.bullets) && industry.bullets.length > 0, `${slug}: industries[${index}].bullets 不能为空`);
  });

  ensure(errors, data.business && typeof data.business === "object", `${slug}: 缺少 business`);
  if (data.business) {
    ensure(errors, Array.isArray(data.business.cards) && data.business.cards.length > 0, `${slug}: business.cards 不能为空`);
    (data.business.cards || []).forEach((card, index) => {
      ensure(errors, isNonEmptyString(card.title), `${slug}: business.cards[${index}].title 不能为空`);
      ensure(errors, Array.isArray(card.bullets) && card.bullets.length > 0, `${slug}: business.cards[${index}].bullets 不能为空`);
    });
  }

  if (data.conclusion) {
    ensure(errors, isNonEmptyString(data.conclusion.text), `${slug}: conclusion.text 不能为空`);
  }

  ensure(errors, Array.isArray(data.sources) && data.sources.length > 0, `${slug}: sources 不能为空`);
  (data.sources || []).forEach((group, index) => {
    ensure(errors, isNonEmptyString(group.title), `${slug}: sources[${index}].title 不能为空`);
    ensure(errors, Array.isArray(group.links) && group.links.length > 0, `${slug}: sources[${index}].links 不能为空`);
    (group.links || []).forEach((link, linkIndex) => {
      ensure(errors, isNonEmptyString(link.label), `${slug}: sources[${index}].links[${linkIndex}].label 不能为空`);
      ensure(errors, isNonEmptyString(link.url), `${slug}: sources[${index}].links[${linkIndex}].url 不能为空`);
    });
  });

  findPlaceholders(data, slug, warnings);

  return { errors, warnings };
};

const validate = (strictMode) => {
  if (!fs.existsSync(manifestPath)) {
    console.error("manifest.json 未找到。");
    process.exit(1);
  }

  const manifest = readJson(manifestPath);
  const errors = [];
  const warningsList = [];

  ensure(errors, Array.isArray(manifest.countries) && manifest.countries.length > 0, "manifest.countries 不能为空");

  const slugSet = new Set();
  (manifest.countries || []).forEach((country) => {
    if (!country || typeof country !== "object") {
      errors.push("manifest.countries 存在无效项");
      return;
    }
    if (!isNonEmptyString(country.slug)) {
      errors.push("manifest.countries.slug 不能为空");
      return;
    }
    if (slugSet.has(country.slug)) {
      errors.push(`manifest.countries 存在重复 slug: ${country.slug}`);
      return;
    }
    slugSet.add(country.slug);

    const filePath = path.join(dataDir, `${country.slug}.json`);
    if (!fs.existsSync(filePath)) {
      errors.push(`缺少数据文件：${country.slug}.json`);
      return;
    }
    try {
      const data = readJson(filePath);
      const { errors: countryErrors, warnings } = validateCountry(data, country.slug);
      errors.push(...countryErrors);
      warnings.forEach((warning) => warningsList.push(warning));
    } catch (error) {
      errors.push(`${country.slug}.json 解析失败：${error.message}`);
    }
  });

  if (manifest.default && !slugSet.has(manifest.default)) {
    errors.push(`manifest.default 未在 countries 中找到: ${manifest.default}`);
  }

  if (warningsList.length) {
    console.warn("发现占位符：");
    warningsList.forEach((item) => console.warn(`- ${item}`));
    console.warn("");
  }

  if (errors.length) {
    console.error("发现问题：");
    errors.forEach((item) => console.error(`- ${item}`));
    process.exit(1);
  }

  if (strictMode && warningsList.length) {
    console.error("严格模式失败：存在占位符。");
    process.exit(1);
  }

  console.log("校验通过：所有国家数据完整。\n");
};

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const generate = (slug, name, force) => {
  if (!slug || !name) {
    console.error("缺少 slug 或国家名称。\n" + usage);
    process.exit(1);
  }

  if (!fs.existsSync(templatePath)) {
    console.error("template.json 未找到。");
    process.exit(1);
  }

  const outputPath = path.join(dataDir, `${slug}.json`);
  if (fs.existsSync(outputPath) && !force) {
    console.error(`${slug}.json 已存在，使用 --force 覆盖。`);
    process.exit(1);
  }

  const template = readJson(templatePath);
  template.country = template.country || {};
  template.country.name = name;
  template.country.slug = slug;
  template.country.official = template.country.official === "TODO" ? name : template.country.official;

  template.hero = template.hero || {};
  template.hero.tag = `全球市场洞察扫描 · ${name}`;
  template.hero.title = `全球市场洞察扫描 —— ${name}`;

  if (template.meta && typeof template.meta.version === "string") {
    template.meta.version = `版本：${formatDate(new Date())}（本地时间）`;
  }

  writeJson(outputPath, template);

  const manifest = fs.existsSync(manifestPath) ? readJson(manifestPath) : { default: slug, countries: [] };
  manifest.countries = Array.isArray(manifest.countries) ? manifest.countries : [];
  const existing = manifest.countries.find((item) => item.slug === slug);
  if (existing) {
    existing.name = name;
  } else {
    manifest.countries.push({ name, slug });
  }
  if (!manifest.default) {
    manifest.default = slug;
  }
  writeJson(manifestPath, manifest);

  console.log(`已生成结构骨架：${path.relative(rootDir, outputPath)}`);
  console.log("已更新 manifest.json");
};

const main = () => {
  const [command, ...rest] = process.argv.slice(2);
  if (!command) {
    console.log(usage);
    process.exit(1);
  }

  if (command === "validate") {
    const strictMode = rest.includes("--strict");
    validate(strictMode);
    return;
  }

  if (command === "generate" || command === "scaffold") {
    const slug = rest[0];
    const force = rest.includes("--force");
    const nameParts = rest.filter((item) => item !== "--force").slice(1);
    const name = nameParts.join(" ");
    generate(slug, name, force);
    return;
  }

  console.log(usage);
  process.exit(1);
};

main();
