/* PUI Theme WebUI · 文案（中文 / English） */
const PUI_LANGS = [["auto", "跟随系统"], ["zh-CN", "简体中文"], ["en-US", "English"]];

const PUI_I18N = {
"zh-CN": {
  status: "模块状态",
  refresh: "刷新",
  reload: "重新读取",
  copyDiag: "复制诊断信息",
  copyLog: "复制日志",
  copied: "已复制",
  copyFail: "复制失败",
  tabOv: "概览", tabList: "叠加层", tabLog: "日志",
  search: "搜索叠加层 / 包名 / 应用",
  fAll: "全部", fOk: "生效", fBad: "未生效", fOff: "已禁用",
  langLabel: "语言", langAuto: "跟随系统",
  loading: "正在读取模块信息…",
  demoChip: "演示模式",
  updLabel: "在线更新", updCheck: "检查更新", updChecking: "检查中…",
  updLatest: "已是最新版本 v{v}", updFail: "检查失败，请在管理器内检查更新",
  updDemo: "演示模式：未联网检查", updNewTitle: "发现新版本",
  updVer: "最新版本", updCode: "版本号", updOpen: "打开发布页",
  updNewHint: "KernelSU / Magisk 也会自动读取 update.json，可直接在模块卡片上更新。",

  note1: "因为模块会跨多个系统，所以会出现某些叠加层 ［资源不匹配］ 属于正常现象，并非模块异常。",
  note2: "而显示 ［目标应用未安装］ 则是你没有安装对应美化覆盖的APP，也属于正常现象，并非模块异常。",

  cEffect: "生效叠加层", cInactive: "未生效", cFiles: "叠加层文件", cEnv: "运行环境",
  sEffect: "覆盖 {n} 个目标应用",
  sInactive: "资源不匹配 {a} · 目标未装 {b}",
  sFiles: "设备已挂载 {n} 个",
  sEnv: "SELinux {s}",

  okT: "主题正常生效",
  okB: "共有 {n} 个叠加层处于生效状态，没有发现异常。",
  warnPartialT: "{n} 个叠加层未生效",
  warnPartialB: "其中 {a} 个资源不匹配、{b} 个目标应用未安装；不影响其余已生效的部分。",
  badNoneT: "叠加层未生效",
  badNoneB: "系统里没有找到已挂载的叠加层。请确认 KernelSU 的 Meta 模块（如 magic_mount_rs）已启用，并重启设备。",
  pendingT: "改动待重启生效",
  pendingB: "模块文件已变更（当前挂载仍是重启前的版本），重启后再查看。",
  noModT: "未找到模块",
  noModB: "无法读取 {path}，请确认模块已安装并启用。",
  disabledT: "模块已停用",
  disabledB: "检测到 disable 标记，叠加层不会挂载。在管理器里重新启用模块并重启即可。",
  noBridgeT: "未连接到 Root 管理器",
  noBridgeB: "请从 KernelSU / APatch 管理器的「WebUI」入口打开本页面；直接用浏览器打开只能看到界面，读不到设备状态。",
  permT: "SELinux 处于 Permissive",
  permB: "Permissive 不是主题的必要条件，建议改回 Enforcing。",
  metaT: "KernelSU 缺少 Meta 模块",
  metaB: "KernelSU 需要 Meta 模块（如 magic_mount_rs）才能把 /product/overlay 挂载出来，否则主题不会生效。",

  rId: "模块 ID", rVer: "版本", rApi: "主题 API", rSupport: "支持范围",
  rApk: "叠加层 APK", rVisible: "设备已挂载", rEffect: "生效 / 资源不匹配 / 目标缺失",
  rDisabled: "已禁用", rDevice: "设备", rBuild: "系统构建", rKernel: "内核",
  rRoot: "Root 方案", rMeta: "Meta 模块", rSelinux: "SELinux",
  rPath: "模块路径", rTime: "状态采集时间",
  vNone: "无", vMetaNone: "未检测到", vUnknown: "未知",

  stEnabled: "生效", stNoIdmap: "资源不匹配", stMissing: "目标未安装",
  stDisabled: "已禁用", stNotListed: "未列出", stOther: "未知",
  shTarget: "目标应用", shPkg: "叠加层包名", shFile: "文件", shPrio: "优先级",
  shRes: "替换资源", shSize: "文件大小", shState: "当前状态",
  shDisable: "禁用（重启生效）", shEnable: "启用（重启生效）",
  shActOk: "操作成功，重启后生效", shActFail: "操作失败",
  exEnabled: "已在系统中生效，资源替换正常。",
  exNoidmap: "系统已加载该叠加层，但里面的资源名在目标应用里一个都找不到，所以完全没生效。常见原因是应用版本更新或应用以分块 APK 安装。",
  exMissing: "目标应用当前没有安装，叠加层会被系统跳过；安装该应用并重启后即可生效。",
  exDisabled: "已被 WebUI 禁用（文件重命名为 .apk.off），重启后系统不会再扫描它。",
  exNotListed: "模块里有这个 APK，但系统没有列出它，可能需要重启，或该 APK 解析失败。",
  exOther: "系统返回了未知状态，通常可以忽略。",
  shRebootHint: "静态叠加层（isStatic）不支持运行时开关，这里通过重命名 APK 文件实现，重启后才会改变。",
  gMissing: "目标未安装",

  emptySearch: "没有匹配的叠加层",
  emptyList: "暂无数据",
  logEmpty: "（暂无日志，重启一次后生成）",
  logHintLabel: "说明",
  dTitle: "PUI Theme 诊断信息"
},
"en-US": {
  status: "Module status",
  refresh: "Refresh",
  reload: "Reload",
  copyDiag: "Copy diagnostics",
  copyLog: "Copy log",
  copied: "Copied",
  copyFail: "Copy failed",
  tabOv: "Overview", tabList: "Overlays", tabLog: "Log",
  search: "Search overlay / package / app",
  fAll: "All", fOk: "Active", fBad: "Inactive", fOff: "Disabled",
  langLabel: "Language", langAuto: "System",
  loading: "Reading module info…",
  demoChip: "Demo mode",
  updLabel: "Online update", updCheck: "Check", updChecking: "Checking…",
  updLatest: "Up to date (v{v})", updFail: "Check failed, use the manager instead",
  updDemo: "Demo mode: network check skipped", updNewTitle: "New version available",
  updVer: "Version", updCode: "Version code", updOpen: "Open release page",
  updNewHint: "KernelSU / Magisk also reads update.json automatically and can update from the module card.",

  note1: "This module spans several systems, so some overlays showing ［resource mismatch］ is normal, not a module fault.",
  note2: "“Target app not installed” means the app that the overlay themes is not installed — ［also normal, not a fault］.",

  cEffect: "Active overlays", cInactive: "Inactive", cFiles: "Overlay files", cEnv: "Runtime",
  sEffect: "Covers {n} target apps",
  sInactive: "Mismatch {a} · Missing {b}",
  sFiles: "{n} mounted on device",
  sEnv: "SELinux {s}",

  okT: "Theme is working",
  okB: "{n} overlays are active. No problems found.",
  warnPartialT: "{n} overlays are inactive",
  warnPartialB: "{a} have resource mismatch, {b} target missing apps. The rest still works.",
  badNoneT: "No overlay is active",
  badNoneB: "No mounted overlay found. Make sure a KernelSU Meta module (e.g. magic_mount_rs) is enabled, then reboot.",
  pendingT: "Changes pending reboot",
  pendingB: "Module files changed (current mount is from before), check again after reboot.",
  noModT: "Module not found",
  noModB: "Cannot read {path}. Make sure the module is installed and enabled.",
  disabledT: "Module is disabled",
  disabledB: "A disable flag was found; overlays will not be mounted. Re-enable the module and reboot.",
  noBridgeT: "Root manager not connected",
  noBridgeB: "Open this page from the WebUI entry of KernelSU / APatch. A normal browser can show the UI but cannot read device state.",
  permT: "SELinux is Permissive",
  permB: "Permissive is not required for this theme; Enforcing is recommended.",
  metaT: "KernelSU Meta module missing",
  metaB: "KernelSU needs a Meta module (e.g. magic_mount_rs) to mount /product/overlay, otherwise the theme will not apply.",

  rId: "Module ID", rVer: "Version", rApi: "Theme API", rSupport: "Supported",
  rApk: "Overlay APKs", rVisible: "Mounted", rEffect: "Active / Mismatch / Missing",
  rDisabled: "Disabled", rDevice: "Device", rBuild: "Build", rKernel: "Kernel",
  rRoot: "Root", rMeta: "Meta module", rSelinux: "SELinux",
  rPath: "Module path", rTime: "Snapshot time",
  vNone: "None", vMetaNone: "Not found", vUnknown: "Unknown",

  stEnabled: "Active", stNoIdmap: "Mismatch", stMissing: "Target missing",
  stDisabled: "Disabled", stNotListed: "Not listed", stOther: "Unknown",
  shTarget: "Target app", shPkg: "Overlay package", shFile: "File", shPrio: "Priority",
  shRes: "Resources", shSize: "Size", shState: "State",
  shDisable: "Disable (after reboot)", shEnable: "Enable (after reboot)",
  shActOk: "Done, effective after reboot", shActFail: "Failed",
  exEnabled: "Active and replacing resources normally.",
  exNoidmap: "The overlay is loaded but none of its resource names exist in the target app, so it has no effect. Usually caused by an app update or split-APK install.",
  exMissing: "The target app is not installed, so the overlay is skipped. Install it and reboot to apply.",
  exDisabled: "Disabled by WebUI (renamed to .apk.off). It will not be scanned after reboot.",
  exNotListed: "The APK exists but the system did not list it. A reboot may be needed, or the APK failed to parse.",
  exOther: "Unknown state reported by the system; usually harmless.",
  shRebootHint: "Static overlays cannot be toggled at runtime. This renames the APK file; the change applies after reboot.",
  gMissing: "Target not installed",

  emptySearch: "No matching overlay",
  emptyList: "No data",
  logEmpty: "(No log yet. Reboot once to generate it.)",
  logHintLabel: "Info",
  dTitle: "PUI Theme diagnostics"
}
};

let PUI_LANG = "auto";
try { PUI_LANG = localStorage.getItem("pui_lang") || "auto"; } catch (e) {}

function i18nMode() { return PUI_LANG; }
function detectLang() {
  const n = (navigator.language || "zh-CN").toLowerCase();
  return n.indexOf("zh") === 0 ? "zh-CN" : "en-US";
}
function curLang() { return PUI_LANG === "auto" ? detectLang() : PUI_LANG; }
function setLang(v) { PUI_LANG = v; try { localStorage.setItem("pui_lang", v); } catch (e) {} }
function t(key, params) {
  const lang = curLang();
  const dict = PUI_I18N[lang] || PUI_I18N["zh-CN"];
  let s = dict[key] !== undefined ? dict[key] : (PUI_I18N["zh-CN"][key] !== undefined ? PUI_I18N["zh-CN"][key] : key);
  if (params) for (const k in params) s = s.split("{" + k + "}").join(params[k]);
  return s;
}
