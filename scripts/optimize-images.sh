#!/usr/bin/env bash
# Generates web-sized derivatives with macOS `sips` (no extra dependencies).
# Originals are never modified. Re-run after adding photos:  npm run images
#
#   public/images/<year>/<file>    -> public/thumbs/<year>/<file-stem>.jpg  (max 720px)
#   public/profile.png             -> public/profile-480.jpg
#   (favicon/app icons are made from public/logo.svg, not generated here)
#   public/og-image.jpg is a hand-made 1200x630 card and is not generated here.
set -euo pipefail
cd "$(dirname "$0")/../public"

command -v sips >/dev/null || { echo "sips not found (macOS only) - skipping"; exit 0; }

count=0
while IFS= read -r -d '' src; do
  rel="${src#images/}"
  out="thumbs/${rel%.*}.jpg"
  if [[ ! -f "$out" || "$src" -nt "$out" ]]; then
    mkdir -p "$(dirname "$out")"
    sips -s format jpeg -s formatOptions 72 -Z 720 "$src" --out "$out" >/dev/null
    count=$((count + 1))
  fi
done < <(find images -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' \) -print0)
echo "thumbnails: $count generated/updated"

if [[ profile.png -nt profile-480.jpg || ! -f profile-480.jpg ]]; then
  sips -s format jpeg -s formatOptions 82 -Z 480 profile.png --out profile-480.jpg >/dev/null
  echo "profile derivatives generated"
fi
