export const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

export const createSection = (id, title, prefix, extraClass) => {
  const section = el("section", extraClass ? `${extraClass} fade-in` : "fade-in");
  section.id = id;
  const h2 = el("h2");
  const span = el("span", null, prefix || "");
  h2.append(span, document.createTextNode(title || ""));
  section.append(h2);
  return section;
};

export const renderTable = (headers, rows, options = {}) => {
  const table = el("table");
  if (!options.hideHeader) {
    const thead = el("thead");
    const trHead = el("tr");
    headers.forEach((header) => {
      const th = el("th", null, header);
      trHead.append(th);
    });
    thead.append(trHead);
    table.append(thead);
  }
  const tbody = el("tbody");
  rows.forEach((row) => {
    const tr = el("tr");
    row.forEach((cell) => {
      tr.append(el("td", null, cell));
    });
    tbody.append(tr);
  });
  table.append(tbody);
  return table;
};

export const createSvgEl = (tag, attrs = {}) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
};
