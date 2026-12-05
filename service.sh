#!/system/bin/sh
# PUI Theme - 开机后生成叠加层状态报告，供 KernelSU WebUI 读取
MODDIR=${0%/*}
OVDIR="$MODDIR/system/product/overlay"
OUT=/data/adb/pui_theme
LOG="$OUT/status.log"

mkdir -p "$OUT" 2>/dev/null
chmod 0755 "$OUT" 2>/dev/null

# 等待开机完成（最多 180 秒）
i=0
while [ "$(getprop sys.boot_completed)" != "1" ] && [ $i -lt 90 ]; do
    sleep 2
    i=$((i + 1))
done
sleep 8

TIME=$(date '+%F %T')
SDK=$(getprop ro.build.version.sdk)
REL=$(getprop ro.build.version.release)
BUILD=$(getprop ro.build.display.id)
MODEL=$(getprop ro.product.model)
VER=$(sed -n 's/^version=//p' "$MODDIR/module.prop" 2>/dev/null | head -n 1)
VCODE=$(sed -n 's/^versionCode=//p' "$MODDIR/module.prop" 2>/dev/null | head -n 1)

APK_MOD=$(ls "$OVDIR"/*.apk 2>/dev/null | wc -l)
APK_OFF=$(ls "$OVDIR"/*.apk.off 2>/dev/null | wc -l)

if [ -d /product/overlay ]; then
    OVDIR_VFS=/product/overlay
else
    OVDIR_VFS=/system/product/overlay
fi

APK_VIS=0
for f in "$OVDIR"/*.apk; do
    [ -f "$f" ] || continue
    [ -f "$OVDIR_VFS/${f##*/}" ] && APK_VIS=$((APK_VIS + 1))
done

# Root 方案
if [ -d /data/adb/ksu ]; then
    MGR=KernelSU
    MGRVER=$(/data/adb/ksu/bin/ksud -V 2>/dev/null | head -n 1)
elif [ -d /data/adb/magisk ]; then
    MGR=Magisk
    MGRVER=$(/data/adb/magisk/magisk -v 2>/dev/null | head -n 1)
elif [ -d /data/adb/ap ]; then
    MGR=APatch
    MGRVER=$(/data/adb/ap/bin/apd -V 2>/dev/null | head -n 1)
else
    MGR=Unknown
    MGRVER=""
fi

META=""
for p in /data/adb/modules/*/module.prop; do
    [ -f "$p" ] || continue
    grep -q '^metamodule=1' "$p" 2>/dev/null || continue
    d=${p%/module.prop}
    [ -e "$d/disable" ] && continue
    META=$(sed -n 's/^name=//p' "$p" | head -n 1)
done

# 叠加层状态：只保留本模块的 APK（按挂载文件名匹配）
STATE_TMP="$OUT/.state.tmp"
NAMES_TMP="$OUT/.names.tmp"
ls -1 "$OVDIR"/*.apk 2>/dev/null | while read -r f; do
    echo "${f##*/}"
done > "$NAMES_TMP"

dumpsys overlay 2>/dev/null | awk -v list="$NAMES_TMP" '
    BEGIN { while ((getline n < list) > 0) if (n != "") ok[n] = 1 }
    $1 ~ /^mPackageName/ { pkg = $2 }
    $1 ~ /^mBaseCodePath/ { base = $2; sub(/.*\//, "", base) }
    $1 ~ /^mState/ {
        if (pkg != "" && base in ok) print pkg "\t" $2
        pkg = ""; base = ""
    }
' > "$STATE_TMP" 2>/dev/null

enabled=$(awk -F'\t' '$2 == "STATE_ENABLED"' "$STATE_TMP" 2>/dev/null | wc -l)
noidmap=$(awk -F'\t' '$2 == "STATE_NO_IDMAP"' "$STATE_TMP" 2>/dev/null | wc -l)
missing=$(awk -F'\t' '$2 == "STATE_MISSING_TARGET"' "$STATE_TMP" 2>/dev/null | wc -l)

# 是否有待重启生效的改动：
#   1) 模块里的 APK 少于已挂载的 APK（新增或刚启用）
#   2) 已重命名为 .apk.off 但仍在 /product/overlay 里挂着（刚禁用）
PENDING=0
[ "$APK_VIS" -lt "$APK_MOD" ] && PENDING=1
for f in "$OVDIR"/*.apk.off; do
    [ -f "$f" ] || continue
    b=${f%.off}
    if [ -f "$OVDIR_VFS/${b##*/}" ]; then PENDING=1; break; fi
done
#   3) 管理器刚安装了新版本（staged 到 modules_update）
[ -e "$MODDIR/update" ] && PENDING=1
[ -d "/data/adb/modules_update/${MODDIR##*/}" ] && PENDING=1

{
    echo "# PUI Theme 状态报告"
    echo "time=$TIME"
    echo "version=$VER ($VCODE)"
    echo "device=$MODEL · Android $REL · API $SDK"
    echo "build=$BUILD"
    echo "manager=$MGR $MGRVER"
    echo "meta=$META"
    echo "apk_module=$APK_MOD"
    echo "apk_visible=$APK_VIS"
    echo "apk_disabled=$APK_OFF"
    echo "overlay_dir=$OVDIR_VFS"
    echo "overlay_enabled=$enabled"
    echo "overlay_noidmap=$noidmap"
    echo "overlay_missing=$missing"
    echo "pending_reboot=$PENDING"
    echo "selinux=$(getenforce 2>/dev/null)"
    echo "---"
    echo "## 无资源映射（资源名与目标应用不匹配，当前不生效）"
    awk -F'\t' '$2 == "STATE_NO_IDMAP" {print $1}' "$STATE_TMP" 2>/dev/null | sort
    echo ""
    echo "## 目标应用未安装"
    awk -F'\t' '$2 == "STATE_MISSING_TARGET" {print $1}' "$STATE_TMP" 2>/dev/null | sort
    echo ""
    echo "## 最近叠加层相关日志"
    logcat -d -b main,system -t 4000 2>/dev/null \
        | grep -iE 'PUITheme|PUIThemed|pui_theme|idmap|overlay.*(error|fail)|failed to (create|load).*overlay' \
        | tail -n 60
} > "$LOG" 2>/dev/null

chmod 0644 "$LOG" 2>/dev/null
rm -f "$STATE_TMP" "$NAMES_TMP" 2>/dev/null

echo "$TIME boot v$VER api=$SDK apk=$APK_MOD/$APK_VIS enabled=$enabled noidmap=$noidmap missing=$missing meta=$META" >> "$OUT/history.log" 2>/dev/null
