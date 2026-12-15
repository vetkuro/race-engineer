#!/bin/sh
# Builds the release files into dist/:
#   vetkuro-race-engineer-X.Y.Z.plugin     the whole plugin (Claude: add it in claude.ai/customize/plugins)
#   vetkuro-race-engineer-X.Y.Z-chatgpt.zip
#                                          the ZIP for the ChatGPT/Codex plugin portal (OAuth block added)
#   race-engineer-X.Y.Z.zip                the race-engineer skill alone (apps that take a skill ZIP)
#   vetkuro-setup-X.Y.Z.zip                the setup skill alone
#   {darwin,linux,win32}.vetkuro-race-engineer.zip
#                                          Gemini CLI extension archives, gemini-extension.json at their root
#                                          (Gemini picks the asset named after the user's platform)
# Usage: sh scripts/build.sh
set -eu

cd "$(dirname "$0")/.."
version=$(node -p "require('./plugin/.claude-plugin/plugin.json').version")
name=$(node -p "require('./plugin/.claude-plugin/plugin.json').name")
out=$(pwd)/dist

rm -rf "$out"
mkdir -p "$out"

# The whole plugin with every client's manifest: plugin/ plus clients/agent-plugins and clients/gemini,
# which stay outside plugin/ because the Claude directory scans that folder (see clients/README.md).
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cp -R plugin/. "$stage/"
cp clients/agent-plugins/plugin.json clients/agent-plugins/mcp.json clients/gemini/gemini-extension.json "$stage/"
cp -R clients/skills/. "$stage/skills/"
(cd "$stage" && zip -qr "$out/$name-$version.plugin" . -x '*.DS_Store')

node scripts/build-chatgpt.mjs "$out/$name-$version-chatgpt.zip" >/dev/null

for platform in darwin linux win32; do
  cp "$out/$name-$version.plugin" "$out/$platform.$name.zip"
done

for skill in "$stage"/skills/*/; do
  skill=$(basename "$skill")
  (cd "$stage/skills" && zip -qr "$out/$skill-$version.zip" "$skill" -x '*.DS_Store')
done

ls -l "$out"
