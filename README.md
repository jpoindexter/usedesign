# usedesign

`/usedesign` — one command that routes across **all** your installed design skills and picks the best 2–5 for the task at hand.

The router uses your installed design skills to select two to five specialists for each task. It covers typography, component systems, native screens, UX flows and visual review.

## What it does

```
/usedesign audit this iOS chart screen for accessibility
  → Skills matched (3): ios-charts-and-data-visualization, ios-accessibility, data-visualization
```

It's a **router skill**, not a new design system. It carries a generated catalog of your design skills + a routing table (task signal → which skills), and defers to your existing family dispatchers (`/ios`, `/design`, `/dec`, `/userflow`, `/wireframe`) when a task sits entirely in one family. When customer, outcome, evidence, metrics, or AI fit are unresolved, it invokes [`/pm`](https://github.com/jpoindexter/product-management-skills) before the design cluster. Use `/usedesign` when the task **spans families**.

## Visual direction and critique

[Design Director](https://github.com/jpoindexter/design-director) is an optional skill for comparing layouts and checking the rendered result. [Try both offline demos](https://github.com/jpoindexter/design-director#try-the-demos) to see how it evaluates an image collection and an agent approval screen.

```text
$usedesign Review our agent approval screen. Show where an unexpected price
change could slip through on a phone. Keep this review read-only.
```

Install the director separately and run `node scripts/build-catalog.mjs` from this repository to refresh discovery. The router checks the active host for availability. It reuses the director if [`$use`](https://github.com/jpoindexter/use-skill) already selected it. Without the director, the router still chooses available specialists.

## Install

```bash
git clone https://github.com/jpoindexter/usedesign.git
cd usedesign
./install.sh
```

`install.sh`:
1. Symlinks `skills/usedesign` into `~/.claude/skills` **and** `~/.codex/skills` (Claude + Codex).
2. Refreshes a user-local catalog from Claude, Codex (including a custom `CODEX_HOME`), and `~/.agents/skills`. Existing unrelated skill paths are preserved.

In a fresh session, type `$usedesign` in Codex or `/usedesign` in Claude Code, then describe your task.

## How routing works

1. Read the task → extract **surface** (iOS / web / data / marketing / wireframe) and **activity** (build / audit / polish / flow / copy / design-system).
2. Consult the user-local catalog, with the [bundled catalog](skills/usedesign/catalog.md) as a fallback.
3. Match against the routing heuristics in [the SKILL](skills/usedesign/SKILL.md), shortlist, **cap at 5**, load, apply.

Full logic lives in [`skills/usedesign/SKILL.md`](skills/usedesign/SKILL.md).

## The catalog

`catalog.md` / `catalog.json` are generated from your installed skills by `scripts/build-catalog.mjs`. The generator reads declared skill names and multiline descriptions. It includes recognized families and an explicit set of standalone design commands. Confirm availability against the active host. Reasoning/critique families (`blind-*`, `si-*`, `nd-*`, `vd-*`) are intentionally excluded.

Added new design skills since install? Regenerate:

```bash
node scripts/build-catalog.mjs            # refresh the user cache
node scripts/build-catalog.mjs <skills-directory> <output-directory>
```

The default output is `$XDG_CACHE_HOME/usedesign` or `~/.cache/usedesign`. Both files stay outside the source checkout. The index lists each skill name once. The active host determines which copy is available. To run the isolated installer and discovery checks, use `bash tests/install.sh`.

## Layout

```
usedesign/
├── README.md · LICENSE · install.sh · .gitignore
├── scripts/build-catalog.mjs        # regenerates the catalog
└── skills/usedesign/
    ├── SKILL.md                     # the router → /usedesign
    ├── catalog.md                   # generated design-skill index (human)
    └── catalog.json                 # generated design-skill index (machine)
```

## License

MIT — see [LICENSE](LICENSE).

## Checking discovery

Run `bash tests/install.sh` to exercise a clean install, reinstall, conflict handling and catalog generation in a temporary home. The catalog uses declared skill names, handles multiline descriptions and skips broken links and Open Design entries that only advertise an upstream bundle. A directory named `decision-*` no longer qualifies as a Design Engineering Canon skill.

Try `$usedesign Audit a shared form for inconsistent controls and type.` For an existing product, start with the local design contract and check for `atomic-design-system`, `design-guide`, `type` and `visual-qa`. Prefer the enabled direct skill, then its namespaced equivalent. Catalog entries describe possible routes and do not install dependencies.
