#!/bin/sh
# Builds the files for manual installs into dist/:
#   vetkuro-race-engineer-X.Y.Z.plugin  the whole plugin (Claude: drop it into a chat to install)
#   race-engineer-X.Y.Z.zip             the race-engineer skill alone (upload in apps that take a skill ZIP)
#   vetkuro-setup-X.Y.Z.zip             the setup skill alone
# Usage: sh scripts/build.sh
set -eu

cd "$(dirname "$0")/.."
version=$(node -p "require('./.claude-plugin/plugin.json').version")
name=$(node -p "require('./.claude-plugin/plugin.json').name")

rm -rf dist
mkdir -p dist

zip -qr "dist/$name-$version.plugin" . \
  -x '.git/*' 'dist/*' 'node_modules/*' '.github/*' 'scripts/*' '*.DS_Store'

for skill in skills/*/; do
  skill=$(basename "$skill")
  (cd skills && zip -qr "../dist/$skill-$version.zip" "$skill" -x '*.DS_Store')
done

ls -l dist
