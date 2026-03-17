// 检查是否有内联数据
const hasInlineData = () => window.CODEX_INLINE_DATA;

export const loadManifest = async () => {
  // 优先使用内联数据
  if (hasInlineData()) {
    console.log('✓ 使用内联数据模式');
    return window.CODEX_INLINE_DATA.manifest;
  }
  
  // 降级到fetch模式
  try {
    console.log('⟳ 尝试从服务器加载数据...');
    const res = await fetch("./data/manifest.json", { cache: "no-store" });
    if (!res.ok) throw new Error("manifest not found");
    return await res.json();
  } catch (error) {
    console.warn('⚠ 无法加载数据:', error.message);
    return {
      default: "indonesia",
      countries: [{ name: "印尼", slug: "indonesia" }],
      error: "无法加载国家清单，请使用本地服务器打开页面或使用 index-standalone.html。"
    };
  }
};

export const loadCountryData = async (slug) => {
  // 优先使用内联数据
  if (hasInlineData() && window.CODEX_INLINE_DATA.countries[slug]) {
    return window.CODEX_INLINE_DATA.countries[slug];
  }
  
  // 降级到fetch模式
  const res = await fetch(`./data/${slug}.json`, { cache: "no-store" });
  if (!res.ok) throw new Error("country data not found");
  return await res.json();
};

export const fillCountrySelect = (selectEl, manifest, current) => {
  selectEl.innerHTML = "";
  manifest.countries.forEach((country) => {
    const option = document.createElement("option");
    option.value = country.slug;
    option.textContent = country.name;
    if (country.slug === current) option.selected = true;
    selectEl.append(option);
  });
};
