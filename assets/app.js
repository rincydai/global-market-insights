import { navConfig } from "./modules/config.js";
import { renderContent } from "./modules/sections.js";
import { loadManifest, loadCountryData, fillCountrySelect } from "./modules/data.js";

const selectors = {
  tag: document.getElementById("tag"),
  title: document.getElementById("title"),
  subtitle: document.getElementById("subtitle"),
  usage: document.getElementById("usage"),
  version: document.getElementById("version"),
  scope: document.getElementById("scope"),
  readingTip: document.getElementById("readingTip"),
  countrySelect: document.getElementById("countrySelect"),
  printButton: document.getElementById("printButton"),
  scrollTopButton: document.getElementById("scrollTopButton"),
  navBar: document.getElementById("navBar"),
  content: document.getElementById("content"),
  progress: document.getElementById("progress")
};

const state = {
  observer: null
};

const renderNav = () => {
  selectors.navBar.innerHTML = "";
  navConfig.forEach((item) => {
    const link = document.createElement("a");
    link.href = `#${item.id}`;
    link.textContent = item.label;
    selectors.navBar.append(link);
  });
};

const renderHero = (data) => {
  const tag = data.hero?.tag || `全球市场洞察扫描 · ${data.country.name}`;
  const title = data.hero?.title || `全球市场洞察扫描 —— ${data.country.name}`;
  const subtitle =
    data.hero?.subtitle || "面向中国大型科技公司与云计算厂商的战略情报版一页式报告。";

  selectors.tag.textContent = tag;
  selectors.title.textContent = title;
  selectors.subtitle.textContent = subtitle;
  document.title = title;
  selectors.usage.textContent = data.meta?.usage || "用途：高层战略决策 / 出海评估 / 投委会参考";
  selectors.version.textContent = data.meta?.version || "版本：";
  selectors.scope.textContent = data.meta?.scope || "范围：";
  selectors.readingTip.textContent = data.meta?.readingTip || "建议阅读方式：";
};

const setFadeObserver = () => {
  if (state.observer) state.observer.disconnect();
  state.observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".fade-in").forEach((el) => state.observer.observe(el));
};

const updateProgress = () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  selectors.progress.style.width = `${pct}%`;
  if (selectors.scrollTopButton) {
    selectors.scrollTopButton.classList.toggle("visible", scrollTop > 320);
  }
};

const showError = (message) => {
  selectors.content.innerHTML = "";
  const section = document.createElement("section");
  section.className = "fade-in";
  section.id = "content-error";
  const h2 = document.createElement("h2");
  h2.textContent = "加载失败";
  const div = document.createElement("div");
  div.className = "empty-state";
  div.textContent = message;
  section.append(h2, div);
  selectors.content.append(section);
  setFadeObserver();
};

const setCountry = async (slug) => {
  try {
    const data = await loadCountryData(slug);
    renderHero(data);
    selectors.content.innerHTML = "";
    selectors.content.append(...renderContent(data));
    setFadeObserver();
    updateProgress();
  } catch (error) {
    showError("未能加载国家数据。请确认 data 目录下有对应的 JSON 文件，并使用本地服务器访问。");
  }
};

const init = async () => {
  renderNav();
  const manifest = await loadManifest();
  const params = new URLSearchParams(window.location.search);
  const defaultSlug = params.get("country") || manifest.default || manifest.countries[0]?.slug;

  fillCountrySelect(selectors.countrySelect, manifest, defaultSlug);
  selectors.countrySelect.addEventListener("change", (event) => {
    const slug = event.target.value;
    const url = new URL(window.location.href);
    url.searchParams.set("country", slug);
    window.history.replaceState({}, "", url);
    setCountry(slug);
  });

  if (manifest.error) {
    console.warn(manifest.error);
  }

  if (defaultSlug) {
    await setCountry(defaultSlug);
  } else {
    showError("未找到默认国家，请检查 manifest 配置。");
  }

  if (selectors.printButton) {
    selectors.printButton.addEventListener("click", () => window.print());
  }

  if (selectors.scrollTopButton) {
    selectors.scrollTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener("scroll", updateProgress);
  updateProgress();
};

init();
