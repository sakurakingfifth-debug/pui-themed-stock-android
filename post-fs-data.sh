#!/system/bin/sh
# PUI Theme - post-fs-data
# 仅做最小化处理：确保叠加层目录与 APK 权限正确，避免个别管理器解压后权限异常
MODDIR=${0%/*}
OVDIR="$MODDIR/system/product/overlay"

[ -d /data/adb/pui_theme ] || mkdir -p /data/adb/pui_theme

if [ -d "$OVDIR" ]; then
    chmod 0755 "$OVDIR" 2>/dev/null
    chmod 0644 "$OVDIR"/*.apk 2>/dev/null
fi

rm -f "$OVDIR"/*.apk.tmp 2>/dev/null
