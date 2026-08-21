#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

TARGET="${1:-$PWD}"

if [ ! -f "$TARGET/package.json" ] || [ ! -d "$TARGET/app" ]; then
  echo "ERROR: target does not look like the Sidra Next.js repo: $TARGET"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Target: $TARGET"
echo "Copying Academy Partner System overlay only..."

while IFS= read -r relative; do
  [ -z "$relative" ] && continue
  [ "$relative" = "ACADEMY_FILE_MANIFEST.txt" ] && continue
  [ "$relative" = "APPLY_ACADEMY_SYSTEM.sh" ] && continue
  [ "$relative" = "ACADEMY_SYSTEM_README.md" ] && continue
  source="$SCRIPT_DIR/$relative"
  [ -e "$source" ] || continue
  mkdir -p "$TARGET/$(dirname "$relative")"
  cp -f "$source" "$TARGET/$relative"
done < "$SCRIPT_DIR/ACADEMY_FILE_MANIFEST.txt"

cp -f "$SCRIPT_DIR/ACADEMY_SYSTEM_README.md" "$TARGET/ACADEMY_SYSTEM_README.md"

echo
echo "Academy overlay applied."
echo "Review with: git status --short"
echo "Then run: npm run typecheck && npm run build"
