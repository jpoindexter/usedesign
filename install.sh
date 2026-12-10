#!/usr/bin/env bash
# Install the router without replacing a user's existing skill.
set -euo pipefail

repo=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
source_dir="$repo/skills/usedesign"
targets=("$HOME/.claude/skills/usedesign" "${CODEX_HOME:-$HOME/.codex}/skills/usedesign")

for target in "${targets[@]}"; do
  if [[ -e "$target" || -L "$target" ]]; then
    if [[ -L "$target" && "$(cd "$target" 2>/dev/null && pwd -P)" == "$source_dir" ]]; then
      continue
    fi
    printf 'Existing skill at %s. No install links changed.\n' "$target" >&2
    exit 1
  fi
done
for target in "${targets[@]}"; do
  [[ -L "$target" ]] && continue
  mkdir -p "$(dirname "$target")"
  ln -s "$source_dir" "$target"
done

if command -v node >/dev/null 2>&1; then
  node "$repo/scripts/build-catalog.mjs"
else
  printf 'Node is unavailable. The bundled catalog is still available.\n'
fi
printf 'Installed usedesign. In Codex type $usedesign. In Claude Code type /usedesign.\n'
