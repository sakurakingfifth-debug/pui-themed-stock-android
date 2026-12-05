#!/system/bin/sh
# PUI Theme - KernelSU / APatch 操作按钮
MODDIR=${0%/*}
OVDIR="$MODDIR/system/product/overlay"
OUT=/data/adb/pui_theme

echo "PUI Theme For Stock Android"
echo "版本: $(sed -n 's/^version=//p' "$MODDIR/module.prop" 2>/dev/null | head -n 1)"
echo "设备: $(getprop ro.product.model) · Android $(getprop ro.build.version.release) (API $(getprop ro.build.version.sdk))"
echo "叠加层: $(ls "$OVDIR"/*.apk 2>/dev/null | wc -l) 个 APK / 已禁用 $(ls "$OVDIR"/*.apk.off 2>/dev/null | wc -l) 个"
echo ""

if [ -f "$OUT/status.log" ]; then
    grep -E '^(overlay_enabled|overlay_noidmap|overlay_missing|apk_visible|pending_reboot|time)=' "$OUT/status.log" 2>/dev/null
else
    echo "尚无状态报告（重启后再试）"
fi
