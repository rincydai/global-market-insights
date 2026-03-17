import { defaultChartColors } from "./config.js";
import { createSvgEl, el } from "./dom.js";

const resolveNumber = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

export const renderBarChart = (chart) => {
  const labels = chart.labels || [];
  const values = (chart.values || []).map(resolveNumber);
  const colors = chart.colors && chart.colors.length ? chart.colors : defaultChartColors;

  const maxValue = Math.max(...values, 1);
  const rowHeight = 28;
  const barHeight = 14;
  const topPad = 10;
  const leftPad = 150;
  const rightPad = 40;
  const width = 640;
  const height = topPad + labels.length * rowHeight;
  const barMaxWidth = width - leftPad - rightPad;

  const svg = createSvgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    width: "100%",
    height: height
  });

  labels.forEach((label, index) => {
    const value = values[index] ?? 0;
    const barWidth = (value / maxValue) * barMaxWidth;
    const y = topPad + index * rowHeight;

    const labelText = createSvgEl("text", {
      x: "0",
      y: (y + barHeight / 2).toString(),
      "dominant-baseline": "middle",
      "font-size": "12",
      fill: "#445056"
    });
    labelText.textContent = label;
    svg.append(labelText);

    const rect = createSvgEl("rect", {
      x: leftPad.toString(),
      y: y.toString(),
      width: barWidth.toString(),
      height: barHeight.toString(),
      rx: "6",
      fill: colors[index % colors.length]
    });
    svg.append(rect);

    const valueText = createSvgEl("text", {
      x: (leftPad + barWidth + 8).toString(),
      y: (y + barHeight / 2).toString(),
      "dominant-baseline": "middle",
      "font-size": "12",
      fill: "#0e1a1a"
    });
    let displayValue = value.toString();
    if (Number.isFinite(chart.valuePrecision)) {
      displayValue = value.toFixed(chart.valuePrecision);
    }
    if (chart.valuePrefix) {
      displayValue = `${chart.valuePrefix}${displayValue}`;
    }
    if (chart.valueSuffix) {
      displayValue = `${displayValue}${chart.valueSuffix}`;
    }
    valueText.textContent = displayValue;
    svg.append(valueText);
  });

  return svg;
};

export const renderLineChart = (chart) => {
  const labels = chart.labels || [];
  const values = (chart.values || []).map(resolveNumber);
  const colors = chart.colors && chart.colors.length ? chart.colors : defaultChartColors;

  const width = 640;
  const height = 260;
  const leftPad = 40;
  const rightPad = 20;
  const topPad = 20;
  const bottomPad = 40;
  const maxValue = Math.max(...values, 1);
  const minValue = Number.isFinite(chart.minValue) ? chart.minValue : 0;
  const usableWidth = width - leftPad - rightPad;
  const usableHeight = height - topPad - bottomPad;
  const xStep = labels.length > 1 ? usableWidth / (labels.length - 1) : usableWidth;
  const valueRange = Math.max(maxValue - minValue, 1);

  const svg = createSvgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    width: "100%",
    height: height
  });

  const axis = createSvgEl("line", {
    x1: leftPad,
    y1: height - bottomPad,
    x2: width - rightPad,
    y2: height - bottomPad,
    stroke: "#d9cfc3",
    "stroke-width": "1"
  });
  svg.append(axis);

  const pathPoints = values.map((value, index) => {
    const x = leftPad + index * xStep;
    const scaledValue = (value - minValue) / valueRange;
    const y = height - bottomPad - scaledValue * usableHeight;
    return { x, y, value };
  });

  if (pathPoints.length) {
    const path = createSvgEl("path", {
      d: pathPoints
        .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
        .join(" "),
      fill: "none",
      stroke: colors[0],
      "stroke-width": "3",
      "stroke-linecap": "round"
    });
    svg.append(path);

    pathPoints.forEach((point, index) => {
      const circle = createSvgEl("circle", {
        cx: point.x,
        cy: point.y,
        r: "4",
        fill: colors[0]
      });
      svg.append(circle);

      const label = createSvgEl("text", {
        x: point.x,
        y: point.y - 10,
        "text-anchor": "middle",
        "font-size": "11",
        fill: "#0e1a1a"
      });
      let displayValue = point.value.toString();
      if (Number.isFinite(chart.valuePrecision)) {
        displayValue = point.value.toFixed(chart.valuePrecision);
      }
      if (chart.valuePrefix) {
        displayValue = `${chart.valuePrefix}${displayValue}`;
      }
      if (chart.valueSuffix) {
        displayValue = `${displayValue}${chart.valueSuffix}`;
      }
      label.textContent = displayValue;
      svg.append(label);

      const xLabel = createSvgEl("text", {
        x: point.x,
        y: height - 16,
        "text-anchor": "middle",
        "font-size": "11",
        fill: "#445056"
      });
      xLabel.textContent = labels[index] || "";
      svg.append(xLabel);
    });
  }

  return svg;
};

export const renderChartCard = (chart) => {
  const card = el("div", "chart-card");
  const title = el("h3", null, chart.title || "图表");
  card.append(title);
  if (chart.unit) {
    const unit = el("div", "chart-unit", `单位：${chart.unit}`);
    card.append(unit);
  }
  const type = (chart.type || "bar").toLowerCase();
  const chartNode = type === "line" ? renderLineChart(chart) : renderBarChart(chart);
  card.append(chartNode);
  if (chart.labels && chart.labels.length && type === "bar") {
    const legend = el("div", "chart-legend");
    const colors = chart.colors && chart.colors.length ? chart.colors : defaultChartColors;
    chart.labels.forEach((label, index) => {
      const item = el("span");
      const dot = el("span", "legend-dot");
      dot.style.background = colors[index % colors.length];
      item.append(dot, document.createTextNode(label));
      legend.append(item);
    });
    card.append(legend);
  }
  if (chart.note) {
    const note = el("div", "chart-note", chart.note);
    card.append(note);
  }
  return card;
};
