import "./static/js/dithering.js?v=0.5.0";
import { destroyEpdWorkbench, initEpdWorkbench } from "./static/js/app.js?v=0.5.0";

window.EPD_API_PREFIX = "/api/epd_gateway";

const EN_EXACT_MAP = {
  "EPD 墨水屏服务中心": "EPD E-Paper Workbench",
  "4.2寸三色 (400×300) · 按需零通信排程与即时插播": "4.2\" 3-Color (400×300) · On-Demand ETag Schedule & Instant Memo",
  "🌗 自动": "🌗 Auto",
  "☀️ 日间": "☀️ Light",
  "🌙 夜间": "🌙 Dark",
  "⏰ 24H 自由排程": "⏰ 24H Schedule",
  "📷 相册工作台 (3卡槽)": "📷 Photo Studio (3 Slots)",
  "📌 桌面即时便签": "📌 Instant Memo",
  "⚙️ 系统设置与网关": "⚙️ Settings & Gateway",
  "📊 24小时全天候时间轴可视化": "📊 24-Hour Timeline",
  "📋 当前排程规则": "📋 Active Schedule Rules",
  "🕒 智能时间排序": "🕒 Smart Sort",
  "➕ 添加自定义时段规则": "➕ Add Schedule Rule",
  "未在任何时段内的闲时兜底模式:": "Fallback Mode (outside scheduled rules):",
  "🖼️ 相册轮播": "🖼️ Photo Album",
  "⛅ 天气与日期": "⛅ Weather & Date",
  "📅 今日日程 (iCal 看板)": "📅 Today's Schedule (iCal)",
  "📆 硬件原生万年历 (农历/节气)": "📆 Native Hardware Calendar",
  "🌙 免打扰休眠 (保持原画面/零通信)": "🌙 Sleep / DND (Zero Refresh)",
  "存入卡槽 1": "Save Slot 1",
  "存入卡槽 2": "Save Slot 2",
  "存入卡槽 3": "Save Slot 3",
  "🔄 刷新数据": "🔄 Refresh",
  "🖼️ 预览早报": "🖼️ Preview",
  "⛅ 立即推送": "⛅ Push Now",
  "🔄 立即同步": "🔄 Sync Now",
  "🖼️ 预览画面": "🖼️ Preview",
  "📅 立即推送": "📅 Push Now",
  "⚡ 立即触发网关同步 (按当前排程刷新)": "⚡ Trigger Gateway Sync Now",
  "📆 立即切换墨水屏至硬件原生万年历 (0x20 指令)": "📆 Switch to Hardware Calendar (0x20)",
  "忽略": "Dismiss",
};

function applyEnglishI18n(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const trimmed = node.nodeValue ? node.nodeValue.trim() : "";
    if (trimmed && EN_EXACT_MAP[trimmed]) {
      node.nodeValue = node.nodeValue.replace(trimmed, EN_EXACT_MAP[trimmed]);
    }
  }
}

class EpdGatewayPanel extends HTMLElement {
  constructor() {
    super();
    this._hass = null;
    this._initialized = false;
    this.attachShadow({ mode: "open" });
  }

  set hass(hass) {
    this._hass = hass;
  }

  get hass() {
    return this._hass;
  }

  async connectedCallback() {
    if (this._initialized) {
      return;
    }
    this._initialized = true;

    const shadow = this.shadowRoot;
    const styleLink = document.createElement("link");
    styleLink.rel = "stylesheet";
    styleLink.href = "/epd_gateway_static/static/css/style.css?v=0.5.0";

    const container = document.createElement("div");
    container.className = "epd-body";

    try {
      const resp = await fetch("/epd_gateway_static/templates/index.html?v=0.5.0");
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const htmlText = await resp.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, "text/html");
      while (doc.body.firstChild) {
        container.appendChild(document.adoptNode(doc.body.firstChild));
      }
    } catch (err) {
      const errBox = document.createElement("div");
      errBox.style.padding = "24px";
      errBox.style.color = "#dc2626";
      errBox.textContent = `Failed to load EPD Workbench: ${err.message}`;
      container.appendChild(errBox);
      shadow.append(styleLink, container);
      return;
    }

    const haLang = (this._hass && this._hass.language) || (navigator && navigator.language) || "zh";
    if (!String(haLang).toLowerCase().startsWith("zh")) {
      applyEnglishI18n(container);
    }

    shadow.append(styleLink, container);
    initEpdWorkbench(shadow, () => this._hass, this);
  }

  disconnectedCallback() {
    destroyEpdWorkbench();
  }
}

if (!customElements.get("epd-gateway-panel")) {
  customElements.define("epd-gateway-panel", EpdGatewayPanel);
}
