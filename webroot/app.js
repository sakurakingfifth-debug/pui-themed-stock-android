/* PUI Theme · KernelSU / APatch WebUI */
const MOD_ID = "PUIThemeForAOSP";
const MOD = "/data/adb/modules/" + MOD_ID;
const OVDIR = MOD + "/system/product/overlay";
const OUTDIR = "/data/adb/pui_theme";
const BRIDGE = window.ksu || window.apatch || window.kernelsu || null;

try {
  if (BRIDGE && typeof BRIDGE.enableEdgeToEdge === "function") BRIDGE.enableEdgeToEdge(true);
} catch (e) {}

const DEMO = /[?&]demo=1/.test(location.search) ||
  (!BRIDGE && (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === "file:"));

const RAW_UPDATE = "https://raw.githubusercontent.com/sakurakingfifth-debug/pui-themed-stock-android/main/update.json";
const RELEASE_TAG = "https://github.com/sakurakingfifth-debug/pui-themed-stock-android/releases/tag/v";

const $ = (s) => document.querySelector(s);
const el = (tag, cls, txt) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt != null) n.textContent = txt;
  return n;
};

function toast(msg) {
  if (BRIDGE && typeof BRIDGE.toast === "function") { try { BRIDGE.toast(msg); return; } catch (e) {} }
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 1800);
}

function norm(r) {
  if (!r) return null;
  if (typeof r === "string") {
    try { const j = JSON.parse(r); return { out: j.stdout || "", err: j.stderr || "" }; }
    catch (e) { return { out: r, err: "" }; }
  }
  if (typeof r === "object") return { out: r.stdout || r.out || "", err: r.stderr || r.err || "" };
  return null;
}

function sh(cmd) {
  return new Promise((resolve, reject) => {
    if (!BRIDGE || typeof BRIDGE.exec !== "function") return reject(new Error("NO_BRIDGE"));
    const name = "__ksu_cb_" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    let done = false;
    function finish(fn, v) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { delete window[name]; } catch (e) {}
      fn(v);
    }
    const timer = setTimeout(() => finish(reject, new Error("bridge timeout")), 15000);
    window[name] = (errno, stdout, stderr) => finish(resolve, { out: stdout || "", err: stderr || "", code: errno });
    let ret;
    try { ret = BRIDGE.exec(cmd, JSON.stringify({ cwd: "/" }), name); }
    catch (e) { return finish(reject, e); }
    const n = norm(ret);
    if (n) finish(resolve, n);
  });
}

const SCRIPT = [
  "M=" + MOD,
  "D=" + OVDIR,
  'echo @@PROP',
  'cat "$M/module.prop" 2>/dev/null',
  'echo @@FLAGS',
  'for f in disable remove update; do [ -e "$M/$f" ] && echo "$f=1" || echo "$f=0"; done',
  'echo @@DEV',
  'echo "model=$(getprop ro.product.model)"',
  'echo "android=$(getprop ro.build.version.release)"',
  'echo "sdk=$(getprop ro.build.version.sdk)"',
  'echo "build=$(getprop ro.build.display.id)"',
  'echo "kernel=$(uname -r)"',
  'echo "selinux=$(getenforce 2>/dev/null)"',
  'echo @@MGR',
  'if [ -d /data/adb/ksu ]; then echo "manager=KernelSU"; echo "ver=$(/data/adb/ksu/bin/ksud -V 2>/dev/null | head -n 1)"; elif [ -d /data/adb/magisk ]; then echo "manager=Magisk"; echo "ver=$(/data/adb/magisk/magisk -v 2>/dev/null | head -n 1)"; elif [ -d /data/adb/ap ]; then echo "manager=APatch"; echo "ver=$(/data/adb/ap/bin/apd -V 2>/dev/null | head -n 1)"; else echo "manager="; echo "ver="; fi',
  'echo @@META',
  'for p in /data/adb/modules/*/module.prop; do [ -f "$p" ] || continue; grep -q "^metamodule=1" "$p" 2>/dev/null || continue; d=${p%/module.prop}; [ -e "$d/disable" ] && continue; sed -n "s/^name=//p" "$p" | head -n 1; done',
  'echo @@COUNT',
  'm=$(ls "$D"/*.apk 2>/dev/null | wc -l); echo "apk_module=$m"',
  'echo "apk_disabled=$(ls "$D"/*.apk.off 2>/dev/null | wc -l)"',
  'VP=/product/overlay; [ -d "$VP" ] || VP=/system/product/overlay',
  'echo "overlay_dir=$VP"',
  'v=0; for f in "$D"/*.apk; do [ -f "$f" ] || continue; [ -f "$VP/${f##*/}" ] && v=$((v+1)); done; echo "apk_visible=$v"',
  'g=0; for f in "$D"/*.apk.off; do [ -f "$f" ] || continue; b=${f%.off}; [ -f "$VP/${b##*/}" ] && g=$((g+1)); done; echo "ghost_apk=$g"',
  'p=0; [ "$v" -lt "$m" ] && p=1; [ "$g" -gt 0 ] && p=1; [ -e "$M/update" ] && p=1; [ -d /data/adb/modules_update/PUIThemeForAOSP ] && p=1; echo "pending_reboot=$p"',
  'echo @@FILES',
  'ls -1 "$D" 2>/dev/null',
  'echo @@STATE',
  'dumpsys overlay 2>/dev/null | awk \'$1 ~ /^mPackageName/ {pkg=$2} $1 ~ /^mState/ {if (pkg != "") print pkg " " $2}\'',
  'echo @@LOG',
  'cat ' + OUTDIR + '/status.log 2>/dev/null',
  'echo @@END'
].join("\n");

const st = { prop: {}, flags: {}, dev: {}, mgr: {}, meta: "", count: {}, files: [], state: {}, log: "" };

function demoRaw() {
  const lines = [
    "@@PROP", "id=" + MOD_ID, "name=PUI Theme For Stock Android", "version=18.0.102",
    "versionCode=180010200", "themeAPI=38.0.1", "supportAPI=36,36.1,37,37.1,37.2,3801", "author=天伞桜",
    "@@FLAGS", "disable=0", "remove=0", "update=0",
    "@@DEV", "model=Pixel 9 Pro XL", "android=17", "sdk=37", "build=DP21.261120.006",
    "kernel=6.1.128-android17", "selinux=Enforcing",
    "@@MGR", "manager=KernelSU", "ver=ksud 3.3.1",
    "@@META", "magic_mount_rs",
    "@@COUNT", "apk_module=" + PUI_OVERLAYS.length,
    "apk_disabled=0", "overlay_dir=/product/overlay",
    "apk_visible=" + PUI_OVERLAYS.length, "pending_reboot=0",
    "@@FILES"
  ];
  PUI_OVERLAYS.forEach((o) => lines.push(o[0]));
  lines.push("@@STATE");
  PUI_OVERLAYS.forEach((o, i) => {
    const s = i % 2 === 0 ? "STATE_ENABLED" : (i % 3 === 0 ? "STATE_NO_IDMAP" : "STATE_MISSING_TARGET");
    lines.push(o[1] + " " + s);
  });
  lines.push("@@LOG", "time=" + new Date().toISOString().slice(0,19).replace("T", " "), "演示模式：以下为示例状态，设备上的实际数据需从 KernelSU WebUI 打开查看。", "@@END");
  return lines.join("\n");
}

function sections(raw) {
  const o = {}; let cur = "";
  raw.replace(/\r/g, "").split("\n").forEach((ln) => {
    if (ln.indexOf("@@") === 0) { cur = ln.slice(2).trim(); o[cur] = []; return; }
    if (cur) o[cur].push(ln);
  });
  return o;
}
function kv(lines) {
  const o = {};
  (lines || []).forEach((ln) => {
    const i = ln.indexOf("=");
    if (i > 0) o[ln.slice(0, i).trim()] = ln.slice(i + 1).trim();
  });
  return o;
}

function apply(raw) {
  const s = sections(raw);
  st.prop = kv(s.PROP); st.flags = kv(s.FLAGS); st.dev = kv(s.DEV);
  st.mgr = kv(s.MGR); st.count = kv(s.COUNT);
  st.meta = (s.META || []).filter(Boolean).map((x) => x.trim()).join(", ");
  st.files = (s.FILES || []).map((x) => x.trim()).filter(Boolean);
  st.state = {};
  (s.STATE || []).forEach((ln) => {
    const m = ln.trim().match(/^(\S+)\s+(\S+)$/);
    if (m) st.state[m[1]] = m[2];
  });
  st.log = (s.LOG || []).join("\n").trim();
}

function num(v) { const n = parseInt(v, 10); return isNaN(n) ? 0 : n; }
function mb(v) {
  if (!v) return "—";
  return v < 1048576 ? Math.round(v / 1024) + " KB" : (Math.round(v / 104857.6) / 10) + " MB";
}

const fileSetCache = () => new Set(st.files);

function kindOf(o) {
  const fs = fileSetCache();
  const hasApk = fs.has(o[0]);
  const hasOff = fs.has(o[0] + ".off");
  if (!hasApk && hasOff) return "disabled";
  if (!hasApk) return "absent";
  const s = st.state[o[1]];
  if (!s) return "notlisted";
  if (s === "STATE_ENABLED") return "enabled";
  if (s === "STATE_NO_IDMAP") return "noidmap";
  if (s === "STATE_MISSING_TARGET") return "missing";
  if (s === "STATE_DISABLED") return "disabled";
  return "other";
}

function stats() {
  const total = PUI_OVERLAYS.length;
  const c = { total, enabled: 0, noidmap: 0, missing: 0, disabled: 0, notlisted: 0, other: 0, absent: 0 };
  const targets = {};
  PUI_OVERLAYS.forEach((o) => {
    const k = kindOf(o);
    c[k] = (c[k] || 0) + 1;
    if (k === "enabled") targets[o[2]] = (targets[o[2]] || 0) + 1;
  });
  const apkModule = num(st.count.apk_module) || (st.files.length ? st.files.filter((f) => /\.apk$/.test(f)).length : total);
  const visible = st.count.apk_visible !== undefined ? num(st.count.apk_visible) : null;
  const inactive = c.noidmap + c.missing + c.notlisted + c.absent + c.other;
  return {
    total, enabled: c.enabled, noidmap: c.noidmap, missing: c.missing,
    disabled: c.disabled, notlisted: c.notlisted, other: c.other, absent: c.absent,
    inactive, apkModule, visible, targets: Object.keys(targets).length,
    pending: st.count.pending_reboot === "1",
    hasModule: !!st.prop.id,
    metaOk: !!st.meta
  };
}

function managerName() {
  if (st.mgr.manager) return st.mgr.manager;
  return BRIDGE ? t("vUnknown") : "—";
}

function stateLabel(k) {
  return {
    enabled: t("stEnabled"), noidmap: t("stNoIdmap"), missing: t("stMissing"),
    disabled: t("stDisabled"), notlisted: t("stNotListed"), absent: t("stDisabled"), other: t("stOther")
  }[k] || t("stOther");
}
function stateDot(k) {
  return { enabled: "ok", noidmap: "warn", missing: "na", disabled: "off", absent: "off", notlisted: "warn", other: "" }[k] || "";
}
function stateExplain(k) {
  return {
    enabled: t("exEnabled"), noidmap: t("exNoidmap"), missing: t("exMissing"),
    disabled: t("exDisabled"), absent: t("exDisabled"), notlisted: t("exNotListed"), other: t("exOther")
  }[k] || t("exOther");
}

function render() {
  const s = stats();
  const noData = !DEMO && !BRIDGE;
  const name = st.prop.name || "PUI Theme For Stock Android";
  $("#modname").textContent = name;
  $("#modver").textContent = st.prop.version ? "v" + st.prop.version + " · " + (st.prop.author || "—") : t("loading");
  document.title = name + " · " + t("status");

  const chips = [st.dev.model, st.dev.android ? "Android " + st.dev.android : "", managerName(), st.dev.selinux].filter(Boolean);
  if (DEMO) chips.push(t("demoChip"));
  const chipBox = $("#chips"); chipBox.textContent = "";
  chips.forEach((c) => chipBox.appendChild(el("span", "", c)));

  const v = $("#verdict");
  let cls = "ok", vt = "", vd = "";
  if (noData) {
    cls = "warn"; vt = t("noBridgeT"); vd = t("noBridgeB");
  } else if (!s.hasModule) {
    cls = "bad"; vt = t("noModT"); vd = t("noModB", { path: MOD });
  } else if (st.flags.disable === "1") {
    cls = "warn"; vt = t("disabledT"); vd = t("disabledB");
  } else if (s.pending) {
    cls = "info"; vt = t("pendingT"); vd = t("pendingB");
  } else if (s.enabled === 0) {
    cls = "bad"; vt = t("badNoneT"); vd = t("badNoneB");
  } else if (s.inactive > 0) {
    cls = "warn"; vt = t("warnPartialT", { n: s.inactive });
    vd = t("warnPartialB", { a: s.noidmap, b: s.missing });
    if (st.dev.selinux === "Permissive") vd += " · " + t("permT");
  } else {
    vt = t("okT"); vd = t("okB", { n: s.enabled });
  }
  v.className = "verdict " + cls;
  v.textContent = "";
  v.appendChild(el("span", "dot " + (cls === "info" ? "info" : cls)));
  const vbox = el("div");
  vbox.appendChild(el("p", "vt", vt));
  vbox.appendChild(el("p", "vd", vd));
  v.appendChild(vbox);

  const cards = $("#cards"); cards.textContent = "";
  const mk = (label, val, sub, dotCls) => {
    const c = el("div", "card");
    const k = el("div", "k");
    k.appendChild(el("span", "dot " + (dotCls || "")));
    k.appendChild(el("span", "", label));
    c.appendChild(k);
    c.appendChild(el("div", "v", val));
    c.appendChild(el("div", "s", sub));
    return c;
  };
  const known = !noData && s.hasModule;
  cards.appendChild(mk(t("cEffect"), known ? s.enabled + " / " + s.total : "—",
    known ? t("sEffect", { n: s.targets }) : t("vUnknown"),
    !known ? "" : (s.enabled === s.total ? "ok" : (s.enabled ? "warn" : "bad"))));
  cards.appendChild(mk(t("cInactive"), known ? String(s.inactive) : "—",
    known ? t("sInactive", { a: s.noidmap, b: s.missing }) : t("vUnknown"),
    !known ? "" : (s.inactive ? "warn" : "ok")));
  cards.appendChild(mk(t("cFiles"), known ? String(s.apkModule) : "—",
    known ? t("sFiles", { n: s.visible == null ? "—" : s.visible }) : t("vUnknown"),
    !known ? "" : (s.visible != null && s.visible < s.apkModule ? "warn" : "ok")));
  cards.appendChild(mk(t("cEnv"), known ? managerName() : "—",
    known ? t("sEnv", { s: st.dev.selinux || "—" }) : t("vUnknown"),
    !known ? "" : (st.dev.selinux === "Permissive" ? "warn" : "ok")));

  const d = $("#detail"); d.textContent = "";
  const row = (l, r, mono) => {
    const x = el("div", "row");
    x.appendChild(el("span", "l", l));
    x.appendChild(el("span", "r" + (mono ? " mono" : ""), (r == null || r === "") ? "—" : String(r)));
    d.appendChild(x);
  };
  row(t("rId"), st.prop.id || MOD_ID, true);
  row(t("rVer"), st.prop.version ? "v" + st.prop.version + " (" + (st.prop.versionCode || "—") + ")" : "—");
  row(t("rApi"), st.prop.themeAPI || "—");
  row(t("rSupport"), st.prop.supportAPI || "—");
  row(t("rApk"), s.apkModule);
  row(t("rVisible"), s.visible == null ? "—" : s.visible + "  ·  " + (st.count.overlay_dir || "/product/overlay"));
  row(t("rEffect"), s.enabled + " / " + s.noidmap + " / " + s.missing);
  row(t("rDisabled"), s.disabled);
  row(t("rDevice"), (st.dev.model || "—") + " · Android " + (st.dev.android || "—") + " (API " + (st.dev.sdk || "—") + ")");
  row(t("rBuild"), st.dev.build || "—", true);
  row(t("rKernel"), st.dev.kernel || "—", true);
  row(t("rRoot"), (st.mgr.manager || "—") + (st.mgr.ver ? "  ·  " + st.mgr.ver : ""));
  row(t("rMeta"), st.meta || t("vMetaNone"));
  row(t("rSelinux"), st.dev.selinux || "—");
  row(t("rPath"), MOD, true);
  row(t("rTime"), (st.log.match(/time=([^\n]+)/) || [])[1] || "—");

  if (noData) { $("#groups").textContent = ""; $("#groups").appendChild(el("div", "empty", t("noBridgeB"))); }
  else renderGroups(s);
  $("#logbox").textContent = st.log || t("logEmpty");
}

let query = "";
let filter = "all";

function renderGroups(s) {
  const groups = {};
  PUI_OVERLAYS.forEach((o) => {
    const g = groups[o[2]] || (groups[o[2]] = { items: [], enabled: 0 });
    const k = kindOf(o);
    g.items.push({ o, k });
    if (k === "enabled") g.enabled++;
  });

  const q = query.trim().toLowerCase();
  const box = $("#groups"); box.textContent = "";
  const keys = Object.keys(groups).sort((a, b) => {
    const A = groups[a], B = groups[b];
    if (B.enabled !== A.enabled) return B.enabled - A.enabled;
    return B.items.length - A.items.length;
  });
  let shown = 0;

  keys.forEach((tgt) => {
    const g = groups[tgt];
    let items = g.items;
    if (filter === "ok") items = items.filter((i) => i.k === "enabled");
    else if (filter === "bad") items = items.filter((i) => i.k !== "enabled" && i.k !== "disabled");
    else if (filter === "off") items = items.filter((i) => i.k === "disabled" || i.k === "absent");
    if (q) items = items.filter((i) => (i.o[0] + " " + i.o[1] + " " + tgt + " " + (PUI_LABELS[tgt] || "")).toLowerCase().indexOf(q) >= 0);
    if (!items.length) return;
    shown += items.length;

    const det = document.createElement("details");
    if (q || filter !== "all") det.open = true;
    const sm = document.createElement("summary");
    const tt = el("span", "t", PUI_LABELS[tgt] || tgt);
    tt.appendChild(el("small", "", tgt));
    sm.appendChild(tt);
    const cnt = el("span", "c" + (g.enabled < g.items.length ? " bad" : ""), g.enabled + "/" + g.items.length);
    sm.appendChild(cnt);
    det.appendChild(sm);

    const list = el("div", "olist");
    items.slice().sort((a, b) => a.o[0].localeCompare(b.o[0])).forEach(({ o, k }) => {
      const it = document.createElement("button");
      it.className = "oitem" + (k === "enabled" ? "" : " off");
      it.appendChild(el("span", "dot " + stateDot(k)));
      it.appendChild(el("span", "", o[0].replace(/\.apk$/, "")));
      it.appendChild(el("span", "p", k === "enabled" ? "P" + o[3] : stateLabel(k)));
      it.onclick = () => openSheet(o, k);
      list.appendChild(it);
    });
    det.appendChild(list);
    box.appendChild(det);
  });

  if (!shown) box.appendChild(el("div", "empty", q ? t("emptySearch") : t("emptyList")));
}

function openSheet(o, k) {
  $("#sheetTitle").textContent = o[0].replace(/\.apk$/, "");
  const body = $("#sheetBody"); body.textContent = "";
  const rows = el("div", "rows");
  const row = (l, r, mono) => {
    const x = el("div", "row");
    x.appendChild(el("span", "l", l));
    x.appendChild(el("span", "r" + (mono ? " mono" : ""), r == null || r === "" ? "—" : String(r)));
    rows.appendChild(x);
  };
  row(t("shTarget"), PUI_LABELS[o[2]] || o[2], !PUI_LABELS[o[2]]);
  row(t("shPkg"), o[1], true);
  row(t("shFile"), o[0], true);
  row(t("shPrio"), o[3], true);
  row(t("shRes"), o[5]);
  row(t("shSize"), mb(o[4]));
  row(t("shState"), stateLabel(k) + (k === "enabled" ? " · P" + o[3] : ""));
  body.appendChild(rows);
  body.appendChild(el("p", "hint", stateExplain(k)));

  if (k !== "absent" && k !== "notlisted") {
    const acts = el("div", "actions");
    const b = document.createElement("button");
    b.className = "btn " + (k === "disabled" ? "primary" : "danger");
    b.textContent = k === "disabled" ? t("shEnable") : t("shDisable");
    b.onclick = async () => {
      b.disabled = true;
      const r = await toggleOverlay(o, k !== "disabled");
      b.disabled = false;
      if (r) { closeSheet(); toast(t("shActOk")); load(); }
      else toast(t("shActFail"));
    };
    acts.appendChild(b);
    body.appendChild(acts);
    body.appendChild(el("p", "hint", t("shRebootHint")));
  }
  $("#sheet").classList.add("show");
}
function closeSheet() { $("#sheet").classList.remove("show"); }

function openRelease(v) {
  const url = RELEASE_TAG + encodeURIComponent(v);
  if (BRIDGE) { sh("am start -a android.intent.action.VIEW -d '" + url + "'").catch(function () {}); return; }
  try { window.open(url, "_blank"); } catch (e) {}
}

function showUpdateSheet(j) {
  $("#sheetTitle").textContent = t("updNewTitle");
  const body = $("#sheetBody"); body.textContent = "";
  const rows = el("div", "rows");
  const row = (l, r) => {
    const x = el("div", "row");
    x.appendChild(el("span", "l", l));
    x.appendChild(el("span", "r", r == null || r === "" ? "—" : String(r)));
    rows.appendChild(x);
  };
  row(t("updVer"), "v" + j.version);
  row(t("updCode"), j.versionCode);
  body.appendChild(rows);
  body.appendChild(el("p", "hint", t("updNewHint")));
  const acts = el("div", "actions");
  const b = document.createElement("button");
  b.className = "btn primary";
  b.textContent = t("updOpen");
  b.onclick = () => openRelease(j.version);
  acts.appendChild(b);
  body.appendChild(acts);
  $("#sheet").classList.add("show");
}

async function checkUpdate() {
  const btn = $("#updBtn");
  if (!btn || btn.disabled) return;
  if (DEMO) { toast(t("updDemo")); return; }
  btn.disabled = true;
  btn.textContent = t("updChecking");
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(RAW_UPDATE + "?t=" + Date.now(), { cache: "no-store", signal: ctl.signal });
    clearTimeout(timer);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    if (num(j.versionCode) > num(st.prop.versionCode)) showUpdateSheet(j);
    else toast(t("updLatest", { v: st.prop.version || "?" }));
  } catch (e) {
    toast(t("updFail"));
  } finally {
    btn.disabled = false;
    btn.textContent = t("updCheck");
  }
}

async function toggleOverlay(o, disable) {
  const f = o[0];
  if (!/^[A-Za-z0-9._-]+$/.test(f)) return false;
  const cmd = disable
    ? 'D=' + OVDIR + '; F="' + f + '"; [ -f "$D/$F" ] && mv "$D/$F" "$D/$F.off" && sync && echo OK || echo FAIL'
    : 'D=' + OVDIR + '; F="' + f + '"; [ -f "$D/$F.off" ] && mv "$D/$F.off" "$D/$F" && sync && echo OK || echo FAIL';
  try {
    const r = await sh(cmd);
    return /OK/.test(r.out);
  } catch (e) { return false; }
}

function diagnostics() {
  const s = stats();
  return [
    t("dTitle") + " · " + (st.prop.version || "—"),
    t("rId") + ": " + (st.prop.id || MOD_ID),
    t("rDevice") + ": " + (st.dev.model || "?") + " / Android " + (st.dev.android || "?") + " (" + (st.dev.build || "?") + ")",
    t("rKernel") + ": " + (st.dev.kernel || "?"),
    t("rRoot") + ": " + (st.mgr.manager || "?") + " " + (st.mgr.ver || ""),
    t("rMeta") + ": " + (st.meta || t("vMetaNone")),
    t("rSelinux") + ": " + (st.dev.selinux || "?"),
    t("cEffect") + ": " + s.enabled + "/" + s.total,
    t("cInactive") + ": " + s.inactive + " (" + t("stNoIdmap") + " " + s.noidmap + " / " + t("stMissing") + " " + s.missing + " / " + t("stNotListed") + " " + s.notlisted + ")",
    t("cFiles") + ": " + s.apkModule + " / " + t("rVisible") + " " + (s.visible == null ? "?" : s.visible),
    t("rTime") + ": " + ((st.log.match(/time=([^\n]+)/) || [])[1] || "?"),
    "",
    t("tabLog") + ":",
    st.log || t("logEmpty")
  ].join("\n");
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t("copied")); return; } catch (e) {}
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); toast(t("copied")); } catch (e2) { toast(t("copyFail")); }
  document.body.removeChild(ta);
}

async function load() {
  $("#refresh").classList.add("spin");
  $("#banner").hidden = true;
  try {
    if (DEMO) {
      apply(demoRaw());
    } else if (!BRIDGE) {
      const b = $("#banner");
      b.hidden = false; b.textContent = "";
      b.appendChild(el("span", "dot warn"));
      const bw = el("div");
      bw.appendChild(el("b", "", t("noBridgeT")));
      bw.appendChild(document.createElement("br"));
      bw.appendChild(document.createTextNode(t("noBridgeB")));
      b.appendChild(bw);
      apply("@@END");
    } else {
      const r = await sh(SCRIPT);
      apply(r.out || "");
      if (!st.prop.id) {
        const b = $("#banner");
        b.hidden = false; b.textContent = "";
        b.appendChild(el("span", "dot bad"));
        const bw = el("div");
        bw.appendChild(el("b", "", t("noModT")));
        bw.appendChild(document.createElement("br"));
        bw.appendChild(document.createTextNode(t("noModB", { path: MOD }) + (r.err ? " (" + r.err.trim() + ")" : "")));
        b.appendChild(bw);
      }
    }
  } catch (e) {
    const b = $("#banner");
    b.hidden = false;
    b.textContent = t("noBridgeT") + ": " + (e && e.message ? e.message : e);
  }
  render();
  $("#refresh").classList.remove("spin");
}

$("#refresh").onclick = load;
$("#reload").onclick = load;
$("#q").oninput = (e) => { query = e.target.value; renderGroups(stats()); };
$("#filters").onclick = (e) => {
  const b = e.target.closest("button[data-f]"); if (!b) return;
  filter = b.dataset.f;
  [...$("#filters").children].forEach((x) => x.classList.toggle("on", x === b));
  renderGroups(stats());
};
$("#copy").onclick = () => copyText(diagnostics());
$("#copylog").onclick = () => copyText(st.log || t("logEmpty"));
$("#sheet").onclick = (e) => { if (e.target.id === "sheet") closeSheet(); };

function setTab(k) {
  [...$("#tabs").children].forEach((x) => x.classList.toggle("on", x.dataset.tab === k));
  ["ov", "list", "log"].forEach((n) => $("#p-" + n).classList.toggle("on", n === k));
}
$("#tabs").onclick = (e) => {
  const b = e.target.closest("button[data-tab]"); if (!b) return;
  setTab(b.dataset.tab);
};
const tabParam = (location.search.match(/[?&]tab=(ov|list|log)\b/) || [])[1];
if (tabParam) setTab(tabParam);

/* 顶栏毛玻璃 */
const bar = $("#topbar");
const veil = bar.querySelector(".veil");
const bands = veil ? veil.children : [];
const TAIL = 20;
function sizeVeil() {
  if (!veil) return;
  const h = Math.round(bar.getBoundingClientRect().height);
  if (!h) return;
  veil.style.height = (h + TAIL) + "px";
  veil.style.background = "linear-gradient(to bottom,var(--bar) 0,var(--bar) " + h + "px,transparent 100%)";
  if (bands.length === 4) {
    bands[0].style.height = Math.max(0, h - 10) + "px";
    bands[1].style.height = h + "px";
    bands[2].style.height = (h + 10) + "px";
    bands[3].style.height = (h + TAIL) + "px";
  }
}
let barRaf = 0;
function syncBar() {
  barRaf = 0;
  const sc = window.scrollY > 6;
  bar.classList.toggle("scrolled", sc);
  sizeVeil();
  if (sc) { setTimeout(sizeVeil, 140); setTimeout(sizeVeil, 320); }
}
window.addEventListener("scroll", () => { if (!barRaf) barRaf = requestAnimationFrame(syncBar); }, { passive: true });
window.addEventListener("resize", sizeVeil);
syncBar();

function fillNote(id, str) {
  const node = $("#" + id);
  if (!node) return;
  node.textContent = "";
  const m = str.match(/^(.*?)［([^］]+)］([\s\S]*)$/);
  if (!m) { node.textContent = str; return; }
  node.appendChild(document.createTextNode(m[1]));
  const tag = el("span", "tag");
  tag.appendChild(document.createTextNode("［"));
  tag.appendChild(el("span", "k", m[2]));
  tag.appendChild(document.createTextNode("］"));
  node.appendChild(tag);
  node.appendChild(document.createTextNode(m[3]));
}

function applyStatic() {
  const keys = ["tabOv", "tabList", "tabLog"];
  document.querySelectorAll("#tabs button").forEach((b, i) => { b.textContent = t(keys[i]); });
  const fk = ["fAll", "fOk", "fBad", "fOff"];
  document.querySelectorAll("#filters button").forEach((b, i) => { b.textContent = t(fk[i]); });
  $("#q").placeholder = t("search");
  $("#copy").textContent = t("copyDiag");
  $("#reload").textContent = t("reload");
  $("#copylog").textContent = t("copyLog");
  $("#refresh").setAttribute("aria-label", t("refresh"));
  $("#updLabel").textContent = t("updLabel");
  $("#updBtn").textContent = t("updCheck");
  $("#langLabel").textContent = t("langLabel");
  fillNote("note1", t("note1"));
  fillNote("note2", t("note2"));
}

function buildLangSel() {
  const cur = i18nMode();
  const found = PUI_LANGS.filter((x) => x[0] === cur)[0];
  $("#langBtn").textContent = cur === "auto" ? t("langAuto") : (found ? found[1] : cur);
  $("#langTitle").textContent = t("langLabel");
  const list = $("#langList"); list.textContent = "";
  PUI_LANGS.forEach(([v, label]) => {
    const b = document.createElement("button");
    b.className = "lopt" + (v === cur ? " on" : "");
    b.appendChild(el("span", "", v === "auto" ? t("langAuto") : label));
    if (v === cur) b.appendChild(el("span", "", "\u2713"));
    b.onclick = () => { setLang(v); closeLang(); applyStatic(); buildLangSel(); load(); };
    list.appendChild(b);
  });
}
$("#updBtn").onclick = checkUpdate;
$("#langBtn").onclick = () => $("#langSheet").classList.add("show");
$("#langSheet").onclick = (e) => { if (e.target.id === "langSheet") closeLang(); };
function closeLang() { $("#langSheet").classList.remove("show"); }

const langParam = (location.search.match(/[?&]lang=([A-Za-z-]+)/) || [])[1];
if (langParam) setLang(langParam);

applyStatic();
buildLangSel();
load();
