SKIPMOUNT=false
PROPFILE=true
POSTFSDATA=true
LATESTARTSERVICE=true

# ============================================================
#  PUI Theme For Stock Android
#  Magisk / KernelSU / APatch 通用安装脚本
# ============================================================

# --- 兼容层：KernelSU / APatch 的安装环境不一定提供全部函数 ---
command -v ui_print >/dev/null 2>&1 || ui_print() { echo "$1"; }
command -v abort >/dev/null 2>&1 || abort() { ui_print "$1"; exit 1; }
command -v set_perm >/dev/null 2>&1 || set_perm() {
    chown "$2:$3" "$1" 2>/dev/null
    chmod "$4" "$1" 2>/dev/null
}
command -v set_perm_recursive >/dev/null 2>&1 || set_perm_recursive() {
    find "$1" -type d 2>/dev/null | while read -r d; do chmod "$4" "$d"; chown "$2:$3" "$d" 2>/dev/null; done
    find "$1" -type f 2>/dev/null | while read -r f; do chmod "$5" "$f"; chown "$2:$3" "$f" 2>/dev/null; done
}

MODID=$(sed -n 's/^id=//p' "$MODPATH/module.prop" | head -n 1)
MODVER=$(sed -n 's/^version=//p' "$MODPATH/module.prop" | head -n 1)
SDK=$(getprop ro.build.version.sdk)
REL=$(getprop ro.build.version.release)
DEV=$(getprop ro.product.model)
OVDIR="$MODPATH/system/product/overlay"

ui_print " "
ui_print "  *******************************************"
ui_print "    PUI Theme For Stock Android"
ui_print "    v$MODVER  ·  $DEV  ·  Android $REL (API $SDK)"
ui_print "  *******************************************"
ui_print " "

# --- 1. 系统版本检查 ---
case "$SDK" in
    36|37|38) ui_print "- 系统版本检查：通过 (API $SDK)" ;;
    *)  ui_print "- [!] 当前 API $SDK 不在模块支持范围（36 / 37 / 38）"
        ui_print "      模块仍会安装，但叠加层可能与系统资源不匹配。" ;;
esac

# --- 2. 叠加层完整性检查 ---
COUNT=$(ls "$OVDIR"/*.apk 2>/dev/null | wc -l)
[ "$COUNT" -gt 0 ] || abort "- [!] 模块内缺少叠加层 APK，安装已终止"
ui_print "- 叠加层 APK：$COUNT 个"

# --- 3. Root 方案与 Meta 模块 ---
MGR="未知"
META=""
if [ -d /data/adb/ksu ]; then
    MGR="KernelSU"
    for p in /data/adb/modules/*/module.prop; do
        [ -f "$p" ] || continue
        grep -q '^metamodule=1' "$p" 2>/dev/null || continue
        d=${p%/module.prop}
        [ -e "$d/disable" ] && continue
        META=$(sed -n 's/^name=//p' "$p" | head -n 1)
    done
elif [ -d /data/adb/magisk ]; then
    MGR="Magisk"
elif [ -d /data/adb/ap ]; then
    MGR="APatch"
fi
ui_print "- Root 方案：$MGR"
if [ "$MGR" = "KernelSU" ]; then
    if [ -n "$META" ]; then
        ui_print "- Meta 模块：$META"
    else
        ui_print "- [!] 未检测到已启用的 Meta 模块"
        ui_print "      KernelSU 需要 Meta 模块（如 magic_mount_rs）挂载 /product，"
        ui_print "      否则叠加层不会生效。"
    fi
fi

# --- 4. 其它叠加层模块冲突提示 ---
OTHER=""
for d in /data/adb/modules/*; do
    [ -d "$d/system/product/overlay" ] || continue
    [ "${d##*/}" = "$MODID" ] && continue
    [ -e "$d/disable" ] && continue
    n=$(ls "$d"/system/product/overlay/*.apk 2>/dev/null | wc -l)
    [ "$n" -ge 10 ] && OTHER="$OTHER ${d##*/}($n)"
done
[ -n "$OTHER" ] && ui_print "- [i] 同时启用的其它叠加层模块：$OTHER"

# --- 5. 清理残留文件 ---
rm -f "$MODPATH/.DS_Store" "$MODPATH/Thumbs.db" 2>/dev/null
find "$MODPATH" -type f -name '*.apk' -size 0 -delete 2>/dev/null
rm -f "$OVDIR"/*.apk.tmp 2>/dev/null

# --- 6. 权限设置 ---
set_perm_recursive "$MODPATH" 0 0 0755 0644
for s in customize.sh post-fs-data.sh service.sh action.sh uninstall.sh; do
    [ -f "$MODPATH/$s" ] && set_perm "$MODPATH/$s" 0 0 0755
done
chmod 0755 "$OVDIR" 2>/dev/null
chmod 0644 "$OVDIR"/*.apk 2>/dev/null

# --- 7. 日志目录 ---
mkdir -p /data/adb/pui_theme
chmod 0755 /data/adb/pui_theme
echo "$(date '+%F %T') install v$MODVER api=$SDK model=$DEV" >> /data/adb/pui_theme/history.log

ui_print "- 安装完成：$COUNT 个叠加层"
ui_print "- 重启后在 KernelSU 管理器点「WebUI」查看生效状态"
ui_print " "
