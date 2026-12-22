#!/usr/bin/env bash
set -eu
repo=$(cd "$(dirname "$0")/.." && pwd -P)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export HOME="$tmp/home" XDG_CACHE_HOME="$tmp/cache" CODEX_HOME="$tmp/codex"
mkdir -p "$HOME/.claude/skills/dec-one" "$CODEX_HOME/skills/ios-two" "$HOME/.agents/skills/flow-three"
for d in "$HOME/.claude/skills/dec-one" "$CODEX_HOME/skills/ios-two" "$HOME/.agents/skills/flow-three"; do
  printf '%s\n' '---' "name: ${d##*/}" 'description: fixture' '---' > "$d/SKILL.md"
done
ln -s "$HOME/.claude/skills/dec-one" "$HOME/.agents/skills/dec-one"
ln -s "$tmp/absent" "$HOME/.agents/skills/ios-broken"
# Use a private checkout copy so an old installer cannot overwrite the tracked catalog.
mkdir "$tmp/checkout"
cp -R "$repo/scripts" "$repo/skills" "$repo/install.sh" "$tmp/checkout/"
baseline=$(cksum < "$tmp/checkout/skills/usedesign/catalog.json")
bash "$tmp/checkout/install.sh"
bash "$tmp/checkout/install.sh"
test -L "$CODEX_HOME/skills/usedesign"
test -L "$HOME/.claude/skills/usedesign"
test "$baseline" = "$(cksum < "$tmp/checkout/skills/usedesign/catalog.json")"
node -e 'const a=require(process.argv[1]);require("node:assert/strict").deepEqual(a.map(e=>e.name).sort(),["dec-one","flow-three","ios-two"])' "$XDG_CACHE_HOME/usedesign/catalog.json"
mkdir "$tmp/single"
node "$tmp/checkout/scripts/build-catalog.mjs" "$CODEX_HOME/skills" "$tmp/single"
node -e 'require("node:assert/strict").deepEqual(require(process.argv[1]).map(e=>e.name),["ios-two"])' "$tmp/single/catalog.json"
mkdir -p "$tmp/extra"/{other-folder,decision-noise,type,atomic-design-system,design-director}
for name in decision-noise type atomic-design-system design-director; do
  printf '%s\n' '---' "name: $name" 'description: fixture' '---' > "$tmp/extra/$name/SKILL.md"
done
printf '%s\n' '---' "name: 'design-guide'" 'description: >-' '  First line' '  second line' '---' > "$tmp/extra/other-folder/SKILL.md"
node "$tmp/checkout/scripts/build-catalog.mjs" "$tmp/extra" "$tmp/result"
node -e 'const a=require(process.argv[1]), assert=require("node:assert/strict"); assert.deepEqual(a.map(s=>s.name).sort(),["atomic-design-system","design-director","design-guide","type"]); assert.equal(a.find(s=>s.name==="design-guide").description,"First line second line")' "$tmp/result/catalog.json"
grep -Fq '**design-director**' "$tmp/result/catalog.md"
mkdir "$tmp/extra/design-md"
printf '%s\n' '---' 'name: design-md' 'description: placeholder' '---' 'This catalogue entry advertises the skill in Open Design.' > "$tmp/extra/design-md/SKILL.md"
node "$tmp/checkout/scripts/build-catalog.mjs" "$tmp/extra" "$tmp/result"
node -e 'require("node:assert/strict").equal(require(process.argv[1]).some(s=>s.name==="design-md"),false)' "$tmp/result/catalog.json"
mkdir "$tmp/foreign"
unlink "$CODEX_HOME/skills/usedesign"
ln -s "$tmp/foreign" "$CODEX_HOME/skills/usedesign"
if bash "$tmp/checkout/install.sh"; then exit 1; fi
test "$(readlink "$CODEX_HOME/skills/usedesign")" = "$tmp/foreign"
printf 'Catalog discovery, isolated refresh, reinstall and conflict checks passed.\n'
