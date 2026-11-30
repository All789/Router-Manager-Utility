#!/usr/bin/env bash
set -euo pipefail

VERSION_NAME="1.0.0"
APK_NAME="RouterManagerUtility-v${VERSION_NAME}.apk"
OUTPUT_DIR="../apk-releases"

echo "Building single universal APK (version: ${VERSION_NAME})..."
./gradlew :app:exportSingleApkOutsideRoot

mkdir -p "${OUTPUT_DIR}"
cp -f "app/build/outputs/apk/release/${APK_NAME}" "${OUTPUT_DIR}/${APK_NAME}"

echo "Single APK ready outside android-app root: ${OUTPUT_DIR}/${APK_NAME}"
