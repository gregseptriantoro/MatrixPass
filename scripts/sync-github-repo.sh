#!/usr/bin/env bash
set -euo pipefail

# Skrip cepat untuk memperbarui deskripsi, homepage GitHub Pages, dan topics repositori
# Prasyarat: GitHub CLI (gh) sudah login (`gh auth login`) dan jq terpasang.

METADATA_FILE=".github/repo-metadata.json"

if [ ! -f "$METADATA_FILE" ]; then
  echo "File $METADATA_FILE tidak ditemukan. Jalankan skrip ini dari root proyek."
  exit 1
fi

if ! command -v gh >/dev/null 2>&1; then
  echo "GitHub CLI (gh) belum terpasang. Pasang dari https://cli.github.com/"
  exit 1
fi

REPO_FULL="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner 2>/dev/null || true)}"

if [ -z "$REPO_FULL" ]; then
  echo "Gagal mendeteksi repositori GitHub secara otomatis."
  echo "Penggunaan: bash scripts/sync-github-repo.sh <owner>/<nama-repo>"
  exit 1
fi

OWNER="${REPO_FULL%%/*}"
NAME="${REPO_FULL#*/}"

if [[ "$NAME" == *.github.io ]]; then
  HOMEPAGE="https://${OWNER}.github.io/"
else
  HOMEPAGE="https://${OWNER}.github.io/${NAME}/"
fi

if command -v jq >/dev/null 2>&1; then
  DESCRIPTION=$(jq -r '.description' "$METADATA_FILE")
  TOPICS_JSON=$(jq -c '{names: .topics}' "$METADATA_FILE")
  PAYLOAD=$(jq -n --arg desc "$DESCRIPTION" --arg home "$HOMEPAGE" '{description: $desc, homepage: $home}')
else
  DESCRIPTION=$(node -e "const fs=require('fs'); console.log(JSON.parse(fs.readFileSync('$METADATA_FILE','utf8')).description)")
  TOPICS_JSON=$(node -e "const fs=require('fs'); console.log(JSON.stringify({names: JSON.parse(fs.readFileSync('$METADATA_FILE','utf8')).topics}))")
  PAYLOAD=$(node -e "console.log(JSON.stringify({description: process.argv[1], homepage: process.argv[2]}))" "$DESCRIPTION" "$HOMEPAGE")
fi

echo "Memperbarui deskripsi dan homepage untuk $REPO_FULL..."
gh api -X PATCH "repos/${REPO_FULL}" --input - <<< "$PAYLOAD" >/dev/null

echo "Memperbarui topics untuk $REPO_FULL..."
gh api -X PUT "repos/${REPO_FULL}/topics" --input - <<< "$TOPICS_JSON" >/dev/null

echo "Selesai! Metadata repositori $REPO_FULL telah diperbarui."
